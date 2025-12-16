import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { DatabaseModule } from '../database/database.module';
import { FigmaService } from './figma.service';
import { FigmaController } from './figma.controller';

@Module({
    imports: [HttpModule, DatabaseModule],
    providers: [FigmaService],
    controllers: [FigmaController],
    exports: [FigmaService],
})
export class FigmaModule { }
