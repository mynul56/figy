import {
    Controller,
    Post,
    Body,
    HttpException,
    HttpStatus,
    UseGuards,
    Request,
} from '@nestjs/common';
import { IsOptional, IsString } from 'class-validator';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FigmaService } from './figma.service';
import { User } from '../database/entities/user.entity';

class FetchFileDto {
    @IsOptional()
    @IsString()
    fileKey?: string;

    @IsOptional()
    @IsString()
    fileUrl?: string;

    @IsOptional()
    @IsString()
    figmaToken?: string; // Personal Figma API token for testing
}

@Controller('figma')
export class FigmaController {
    constructor(
        private figmaService: FigmaService,
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) { }

    /**
     * POST /api/figma/fetch
     * Fetch Figma file and store in database
     */
    @Post('fetch')
    // @UseGuards(JwtAuthGuard) // TODO: Add auth guard
    async fetchFile(@Body() dto: FetchFileDto, @Request() req: any) {
        // Extract file key from URL or use provided key
        let fileKey: string | null | undefined = dto.fileKey;

        if (dto.fileUrl && !fileKey) {
            fileKey = this.figmaService.extractFileKey(dto.fileUrl);
        }

        if (!fileKey) {
            throw new HttpException(
                'Invalid Figma file URL or key',
                HttpStatus.BAD_REQUEST,
            );
        }

        // TODO: Get userId from JWT token
        // For now, create or get a test user
        let user = await this.userRepository.findOne({
            where: { email: 'test@example.com' }
        });

        if (!user) {
            user = this.userRepository.create({
                email: 'test@example.com',
                name: 'Test User',
            });
            user = await this.userRepository.save(user);
        }

        // If figmaToken is provided, store it temporarily
        if (dto.figmaToken) {
            await this.figmaService.storeToken(
                user.id,
                dto.figmaToken,
                null,
                365 * 24 * 60 * 60 // 1 year expiry for testing
            );
        }

        const figmaFile = await this.figmaService.fetchFile(fileKey, user.id);

        return {
            success: true,
            data: {
                id: figmaFile.id,
                fileKey: figmaFile.fileKey,
                fileName: figmaFile.fileName,
                lastSyncedAt: figmaFile.lastSyncedAt,
            },
        };
    }
}
