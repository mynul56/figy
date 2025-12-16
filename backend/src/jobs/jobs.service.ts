import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Queue } from 'bull';
import {
    GenerationJob,
    JobStatus,
} from '../database/entities/generation-job.entity';

export interface CreateJobDto {
    userId: string;
    figmaFileId: string;
    projectName: string;
    featureName?: string;
}

/**
 * Jobs Service
 * 
 * Manages async code generation jobs using BullMQ.
 * 
 * Job lifecycle:
 * 1. pending - Job created, waiting for worker
 * 2. processing - Worker actively generating code
 * 3. completed - ZIP file ready for download
 * 4. failed - Error occurred
 */
@Injectable()
export class JobsService {
    constructor(
        @InjectQueue('code-generation')
        private codeGenerationQueue: Queue,
        @InjectRepository(GenerationJob)
        private jobRepository: Repository<GenerationJob>,
    ) { }

    /**
     * Create a new code generation job
     */
    async createJob(dto: CreateJobDto): Promise<GenerationJob> {
        // Create job record
        const job = this.jobRepository.create({
            userId: dto.userId,
            figmaFileId: dto.figmaFileId,
            status: JobStatus.PENDING,
            progress: 0,
            generationOptions: {
                projectName: dto.projectName,
                featureName: dto.featureName || 'home',
            },
        });

        const savedJob = await this.jobRepository.save(job);

        // Add to queue
        await this.codeGenerationQueue.add('generate', {
            jobId: savedJob.id,
            userId: dto.userId,
            figmaFileId: dto.figmaFileId,
            projectName: dto.projectName,
            featureName: dto.featureName,
        });

        return savedJob;
    }

    /**
     * Get job by ID
     */
    async getJob(jobId: string, userId: string): Promise<GenerationJob | null> {
        return this.jobRepository.findOne({
            where: { id: jobId, userId },
            relations: ['figmaFile'],
        });
    }

    /**
     * Get all jobs for user
     */
    async getUserJobs(userId: string): Promise<GenerationJob[]> {
        return this.jobRepository.find({
            where: { userId },
            order: { createdAt: 'DESC' },
            relations: ['figmaFile'],
        });
    }

    /**
     * Update job status
     */
    async updateJobStatus(
        jobId: string,
        status: JobStatus,
        progress?: number,
        errorMessage?: string,
    ): Promise<void> {
        const updates: Partial<GenerationJob> = { status };

        if (progress !== undefined) {
            updates.progress = progress;
        }

        if (errorMessage) {
            updates.errorMessage = errorMessage;
        }

        if (status === JobStatus.PROCESSING && !updates.startedAt) {
            updates.startedAt = new Date();
        }

        if (status === JobStatus.COMPLETED || status === JobStatus.FAILED) {
            updates.completedAt = new Date();
        }

        await this.jobRepository.update(jobId, updates);
    }

    /**
     * Set job output path
     */
    async setJobOutput(jobId: string, outputPath: string): Promise<void> {
        await this.jobRepository.update(jobId, { outputPath });
    }
}
