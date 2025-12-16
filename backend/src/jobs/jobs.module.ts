import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { DatabaseModule } from '../database/database.module';
import { FigmaModule } from '../figma/figma.module';
import { ParserModule } from '../parser/parser.module';
import { GeneratorModule } from '../generator/generator.module';
import { JobsService } from './jobs.service';
import { JobsController } from './jobs.controller';
import { CodeGenerationProcessor } from './code-generation.processor';

@Module({
    imports: [
        BullModule.registerQueue({
            name: 'code-generation',
        }),
        DatabaseModule,
        FigmaModule,
        ParserModule,
        GeneratorModule,
    ],
    providers: [JobsService, CodeGenerationProcessor],
    controllers: [JobsController],
    exports: [JobsService],
})
export class JobsModule { }
