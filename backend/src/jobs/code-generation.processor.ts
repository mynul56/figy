import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as path from 'path';
import archiver from 'archiver';
import * as fs from 'fs';
import { createWriteStream } from 'fs';
import { FigmaFile } from '../database/entities/figma-file.entity';
import { FlutterCodeGeneratorService } from '../generator/flutter-code-generator.service';
import { JobsService } from './jobs.service';
import { JobStatus } from '../database/entities/generation-job.entity';

/**
 * Code Generation Processor
 * 
 * BullMQ worker that handles async code generation jobs.
 * 
 * Steps:
 * 1. Fetch Figma file from database
 * 2. Generate Flutter project
 * 3. Create ZIP file
 * 4. Update job status
 */
@Processor('code-generation')
export class CodeGenerationProcessor {
    constructor(
        private flutterGenerator: FlutterCodeGeneratorService,
        private jobsService: JobsService,
        @InjectRepository(FigmaFile)
        private figmaFileRepository: Repository<FigmaFile>,
    ) { }

    @Process('generate')
    async handleGeneration(job: Job): Promise<void> {
        const { jobId, figmaFileId, projectName, featureName } = job.data;

        try {
            console.log(`🔨 Starting code generation for job ${jobId}`);

            // Update status to processing
            await this.jobsService.updateJobStatus(
                jobId,
                JobStatus.PROCESSING,
                10,
            );

            // Step 1: Fetch Figma file
            const figmaFile = await this.figmaFileRepository.findOne({
                where: { id: figmaFileId },
            });

            if (!figmaFile) {
                throw new Error('Figma file not found');
            }

            await this.jobsService.updateJobStatus(
                jobId,
                JobStatus.PROCESSING,
                30,
            );

            // Step 2: Generate Flutter project
            const outputPath = path.join(process.cwd(), 'generated', jobId);
            const projectPath = await this.flutterGenerator.generateFlutterProject(
                figmaFile.rawJson,
                {
                    projectName,
                    outputPath,
                    featureName,
                },
            );

            await this.jobsService.updateJobStatus(
                jobId,
                JobStatus.PROCESSING,
                70,
            );

            // Step 3: Create ZIP file
            const zipPath = path.join(outputPath, `${projectName}.zip`);
            await this.createZip(projectPath, zipPath);

            await this.jobsService.updateJobStatus(
                jobId,
                JobStatus.PROCESSING,
                90,
            );

            // Step 4: Save output path and mark complete
            await this.jobsService.setJobOutput(jobId, zipPath);
            await this.jobsService.updateJobStatus(
                jobId,
                JobStatus.COMPLETED,
                100,
            );

            console.log(`✅ Code generation completed for job ${jobId}`);
        } catch (error) {
            console.error(`❌ Code generation failed for job ${jobId}:`, error);
            await this.jobsService.updateJobStatus(
                jobId,
                JobStatus.FAILED,
                0,
                error.message,
            );
        }
    }

    /**
     * Create ZIP archive of generated project
     */
    private async createZip(
        sourceDir: string,
        zipPath: string,
    ): Promise<void> {
        return new Promise((resolve, reject) => {
            const output = createWriteStream(zipPath);
            const archive = archiver('zip', { zlib: { level: 9 } });

            output.on('close', () => {
                console.log(`📦 ZIP created: ${archive.pointer()} bytes`);
                resolve();
            });

            archive.on('error', (err: Error) => {
                reject(err);
            });

            archive.pipe(output);
            archive.directory(sourceDir, false);
            archive.finalize();
        });
    }
}
