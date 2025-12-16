import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosResponse } from 'axios';
import { FigmaFile } from '../database/entities/figma-file.entity';
import { FigmaToken } from '../database/entities/figma-token.entity';

/**
 * Figma API Service
 * 
 * Handles all interactions with Figma REST API:
 * - OAuth2 token management
 * - File retrieval (GET /v1/files/{file_key})
 * - Image export (GET /v1/images/{file_key})
 * 
 * References:
 * - https://www.figma.com/developers/api
 * - https://www.figma.com/developers/docs/oauth/
 */
@Injectable()
export class FigmaService {
    private readonly figmaApiBaseUrl: string;

    constructor(
        private configService: ConfigService,
        private httpService: HttpService,
        @InjectRepository(FigmaFile)
        private figmaFileRepository: Repository<FigmaFile>,
        @InjectRepository(FigmaToken)
        private figmaTokenRepository: Repository<FigmaToken>,
    ) {
        this.figmaApiBaseUrl =
            this.configService.get('FIGMA_API_BASE_URL') ||
            'https://api.figma.com/v1';
    }

    /**
     * Fetch Figma file by file key
     * GET /v1/files/{file_key}
     */
    async fetchFile(fileKey: string, userId: string): Promise<any> {
        try {
            // Get active token for user
            const token = await this.getActiveToken(userId);
            if (!token) {
                throw new HttpException(
                    'No active Figma token found. Please authenticate.',
                    HttpStatus.UNAUTHORIZED,
                );
            }

            // Make API request
            const response: AxiosResponse = await firstValueFrom(
                this.httpService.get(`${this.figmaApiBaseUrl}/files/${fileKey}`, {
                    headers: {
                        'X-Figma-Token': token.accessToken,
                    },
                }) as any,
            );

            const figmaData = response.data;

            // Store or update in database
            let figmaFile = await this.figmaFileRepository.findOne({
                where: { fileKey, userId },
            });

            if (figmaFile) {
                // Update existing
                figmaFile.rawJson = figmaData;
                figmaFile.fileName = figmaData.name;
                figmaFile.lastSyncedAt = new Date();
            } else {
                // Create new
                figmaFile = this.figmaFileRepository.create({
                    fileKey,
                    fileName: figmaData.name,
                    rawJson: figmaData,
                    userId,
                    lastSyncedAt: new Date(),
                });
            }

            await this.figmaFileRepository.save(figmaFile);

            return figmaFile;
        } catch (error) {
            if (error.response?.status === 403) {
                throw new HttpException(
                    'Access denied to Figma file. Check permissions.',
                    HttpStatus.FORBIDDEN,
                );
            }
            if (error.response?.status === 404) {
                throw new HttpException(
                    'Figma file not found. Check the file key.',
                    HttpStatus.NOT_FOUND,
                );
            }
            throw new HttpException(
                `Failed to fetch Figma file: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Export images from Figma file
     * GET /v1/images/{file_key}
     */
    async exportImages(
        fileKey: string,
        nodeIds: string[],
        userId: string,
        format: 'png' | 'svg' = 'png',
    ): Promise<Record<string, string>> {
        try {
            const token = await this.getActiveToken(userId);
            if (!token) {
                throw new HttpException(
                    'No active Figma token found.',
                    HttpStatus.UNAUTHORIZED,
                );
            }

            const response: AxiosResponse = await firstValueFrom(
                this.httpService.get(`${this.figmaApiBaseUrl}/images/${fileKey}`, {
                    params: {
                        ids: nodeIds.join(','),
                        format,
                        scale: 2,
                    },
                    headers: {
                        'X-Figma-Token': token.accessToken,
                    },
                }) as any,
            );

            return response.data.images;
        } catch (error) {
            throw new HttpException(
                `Failed to export images: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    /**
     * Store OAuth2 access token
     */
    async storeToken(
        userId: string,
        accessToken: string,
        refreshToken: string | null,
        expiresIn: number,
    ): Promise<FigmaToken> {
        // Deactivate old tokens
        await this.figmaTokenRepository.update(
            { userId, isActive: true },
            { isActive: false },
        );

        // Create new token
        const expiresAt = new Date();
        expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn);

        const token = this.figmaTokenRepository.create({
            userId: userId || '',
            accessToken, // TODO: Encrypt in production
            refreshToken: refreshToken || null,
            expiresAt,
            isActive: true,
        });

        return await this.figmaTokenRepository.save(token);
    }

    /**
     * Get active token for user
     */
    async getActiveToken(userId: string): Promise<FigmaToken | null> {
        return this.figmaTokenRepository.findOne({
            where: {
                userId,
                isActive: true,
            },
            order: {
                createdAt: 'DESC',
            },
        });
    }

    /**
     * Extract file key from Figma URL
     * https://www.figma.com/file/{file_key}/...
     */
    extractFileKey(url: string): string | null {
        const regex = /figma\.com\/(?:file|design)\/([a-zA-Z0-9]+)/;
        const match = url.match(regex);
        return match ? match[1] : null;
    }
}
