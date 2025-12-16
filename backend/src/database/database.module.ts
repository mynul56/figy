import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { FigmaFile } from './entities/figma-file.entity';
import { GenerationJob } from './entities/generation-job.entity';
import { FigmaToken } from './entities/figma-token.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([User, FigmaFile, GenerationJob, FigmaToken]),
    ],
    exports: [TypeOrmModule],
})
export class DatabaseModule { }
