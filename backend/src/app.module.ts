import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';

// Modules
import { FigmaModule } from './figma/figma.module';
import { ParserModule } from './parser/parser.module';
import { GeneratorModule } from './generator/generator.module';
import { JobsModule } from './jobs/jobs.module';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';

@Module({
    imports: [
        // Config
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),

        // Database
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                type: 'postgres',
                host: configService.get('DB_HOST') || 'localhost',
                port: configService.get('DB_PORT') || 5432,
                username: configService.get('DB_USERNAME') || 'figma_user',
                password: configService.get('DB_PASSWORD') || 'figma_password',
                database: configService.get('DB_DATABASE') || 'figma_flutter_generator',
                autoLoadEntities: true,
                synchronize: configService.get('NODE_ENV') === 'development',
                logging: configService.get('NODE_ENV') === 'development',
            }),
        }),

        // Redis + BullMQ
        BullModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                redis: {
                    host: configService.get('REDIS_HOST'),
                    port: configService.get('REDIS_PORT'),
                },
            }),
        }),

        // Feature modules
        DatabaseModule,
        AuthModule,
        FigmaModule,
        ParserModule,
        GeneratorModule,
        JobsModule,
    ],
})
export class AppModule { }
