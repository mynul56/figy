import { Module } from '@nestjs/common';
import { TokenParserService } from './token-parser.service';
import { LayoutMapperService } from './layout-mapper.service';
import { ComponentClassifierService } from './component-classifier.service';

@Module({
    providers: [
        TokenParserService,
        LayoutMapperService,
        ComponentClassifierService,
    ],
    exports: [
        TokenParserService,
        LayoutMapperService,
        ComponentClassifierService,
    ],
})
export class ParserModule { }
