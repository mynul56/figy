import { Module } from '@nestjs/common';
import { ParserModule } from '../parser/parser.module';
import { FlutterCodeGeneratorService } from './flutter-code-generator.service';
import { BlocGeneratorService } from './bloc-generator.service';
import { ThemeGeneratorService } from './theme-generator.service';
import { WidgetGeneratorService } from './widget-generator.service';

@Module({
    imports: [ParserModule],
    providers: [
        FlutterCodeGeneratorService,
        BlocGeneratorService,
        ThemeGeneratorService,
        WidgetGeneratorService,
    ],
    exports: [FlutterCodeGeneratorService],
})
export class GeneratorModule { }
