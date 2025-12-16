import {
    Controller,
    Post,
    Get,
    Param,
    Body,
    HttpException,
    HttpStatus,
    Res,
    StreamableFile,
} from '@nestjs/common';
import { IsString, IsOptional } from 'class-validator';
import { Response } from 'express';
import { createReadStream, existsSync } from 'fs';
import { JobsService } from './jobs.service';

class CreateJobDto {
    @IsString()
    figmaFileId: string;

    @IsString()
    projectName: string;

    @IsOptional()
    @IsString()
    featureName?: string;
}

@Controller('jobs')
export class JobsController {
    constructor(private jobsService: JobsService) { }

    /**
     * POST /api/jobs
     * Create a new code generation job
     */
    @Post()
    async createJob(@Body() dto: CreateJobDto) {
        // TODO: Get userId from JWT
        const userId = 'test-user-id';

        if (!dto.figmaFileId || !dto.projectName) {
            throw new HttpException(
                'figmaFileId and projectName are required',
                HttpStatus.BAD_REQUEST,
            );
        }

        const job = await this.jobsService.createJob({
            userId,
            ...dto,
        });

        return {
            success: true,
            data: {
                jobId: job.id,
                status: job.status,
                progress: job.progress,
            },
        };
    }

    /**
     * GET /api/jobs/:jobId
     * Get job status
     */
    @Get(':jobId')
    async getJob(@Param('jobId') jobId: string) {
        // TODO: Get userId from JWT
        const userId = 'test-user-id';

        const job = await this.jobsService.getJob(jobId, userId);

        if (!job) {
            throw new HttpException('Job not found', HttpStatus.NOT_FOUND);
        }

        return {
            success: true,
            data: {
                id: job.id,
                status: job.status,
                progress: job.progress,
                errorMessage: job.errorMessage,
                outputPath: job.outputPath,
                startedAt: job.startedAt,
                completedAt: job.completedAt,
                figmaFile: job.figmaFile
                    ? {
                        fileKey: job.figmaFile.fileKey,
                        fileName: job.figmaFile.fileName,
                    }
                    : null,
            },
        };
    }

    /**
     * GET /api/jobs
     * Get all jobs for user
     */
    @Get()
    async getUserJobs() {
        // TODO: Get userId from JWT
        const userId = 'test-user-id';

        const jobs = await this.jobsService.getUserJobs(userId);

        return {
            success: true,
            data: jobs.map((job) => ({
                id: job.id,
                status: job.status,
                progress: job.progress,
                createdAt: job.createdAt,
                figmaFile: job.figmaFile
                    ? {
                        fileKey: job.figmaFile.fileKey,
                        fileName: job.figmaFile.fileName,
                    }
                    : null,
            })),
        };
    }

    /**
     * GET /api/jobs/:jobId/download
     * Download generated ZIP file
     */
    @Get(':jobId/download')
    async downloadJob(
        @Param('jobId') jobId: string,
        @Res({ passthrough: true }) res: Response,
    ): Promise<StreamableFile> {
        // TODO: Get userId from JWT
        const userId = 'test-user-id';

        const job = await this.jobsService.getJob(jobId, userId);

        if (!job) {
            throw new HttpException('Job not found', HttpStatus.NOT_FOUND);
        }

        if (job.status !== 'completed') {
            throw new HttpException(
                'Job not completed yet',
                HttpStatus.BAD_REQUEST,
            );
        }

        if (!job.outputPath || !existsSync(job.outputPath)) {
            throw new HttpException(
                'Generated file not found',
                HttpStatus.NOT_FOUND,
            );
        }

        const file = createReadStream(job.outputPath);
        const filename = `${job.generationOptions.projectName}.zip`;

        res.set({
            'Content-Type': 'application/zip',
            'Content-Disposition': `attachment; filename="${filename}"`,
        });

        return new StreamableFile(file);
    }
}
