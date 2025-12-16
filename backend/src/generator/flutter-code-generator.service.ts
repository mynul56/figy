import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs/promises';
import { TokenParserService } from '../parser/token-parser.service';
import { LayoutMapperService } from '../parser/layout-mapper.service';
import { ComponentClassifierService } from '../parser/component-classifier.service';
import { BlocGeneratorService } from './bloc-generator.service';
import { ThemeGeneratorService } from './theme-generator.service';
import { WidgetGeneratorService } from './widget-generator.service';

export interface GenerationOptions {
    projectName: string;
    outputPath: string;
    featureName?: string;
}

/**
 * Flutter Code Generator Service
 * 
 * Orchestrates the entire code generation pipeline:
 * 1. Parse design tokens
 * 2. Map layouts
 * 3. Classify components
 * 4. Generate theme files
 * 5. Generate BLoC files
 * 6. Generate widgets
 * 7. Package as Flutter project
 */
@Injectable()
export class FlutterCodeGeneratorService {
    constructor(
        private tokenParser: TokenParserService,
        private layoutMapper: LayoutMapperService,
        private componentClassifier: ComponentClassifierService,
        private blocGenerator: BlocGeneratorService,
        private themeGenerator: ThemeGeneratorService,
        private widgetGenerator: WidgetGeneratorService,
    ) { }

    /**
     * Main generation method
     */
    async generateFlutterProject(
        figmaJson: any,
        options: GenerationOptions,
    ): Promise<string> {
        const { projectName, outputPath, featureName = 'home' } = options;
        const projectPath = path.join(outputPath, projectName);

        // Step 1: Parse design tokens
        console.log('📦 Parsing design tokens...');
        const tokens = this.tokenParser.parseTokens(figmaJson);

        // Step 2: Create project structure
        console.log('📁 Creating project structure...');
        await this.createProjectStructure(projectPath);

        // Step 3: Generate theme files
        console.log('🎨 Generating theme files...');
        await this.themeGenerator.generateThemeFiles(tokens, projectPath);

        // Step 4: Generate BLoC files
        console.log('🧩 Generating BLoC files...');
        await this.blocGenerator.generateBlocFiles(featureName, projectPath);

        // Step 5: Generate widgets
        console.log('🎯 Generating widgets...');
        const rootNode = figmaJson.document.children[0]; // First page
        await this.widgetGenerator.generateWidgets(
            rootNode,
            featureName,
            projectPath,
            this.layoutMapper,
            this.componentClassifier,
        );

        // Step 6: Generate pubspec.yaml
        console.log('📦 Generating pubspec.yaml...');
        await this.generatePubspec(projectName, projectPath);

        // Step 7: Generate main.dart
        console.log('🚀 Generating main.dart...');
        await this.generateMain(featureName, projectPath);

        // Step 8: Generate README
        console.log('📝 Generating README...');
        await this.generateReadme(projectName, projectPath);

        console.log('✅ Flutter project generated successfully!');
        return projectPath;
    }

    /**
     * Create Flutter project folder structure
     */
    private async createProjectStructure(projectPath: string): Promise<void> {
        const dirs = [
            'lib',
            'lib/core',
            'lib/core/theme',
            'lib/core/constants',
            'lib/core/utils',
            'lib/features',
            'assets',
            'assets/images',
            'assets/icons',
            'test',
        ];

        for (const dir of dirs) {
            await fs.mkdir(path.join(projectPath, dir), { recursive: true });
        }
    }

    /**
     * Generate pubspec.yaml
     */
    private async generatePubspec(
        projectName: string,
        projectPath: string,
    ): Promise<void> {
        const content = `name: ${projectName}
description: A Flutter project generated from Figma design
version: 1.0.0+1

environment:
  sdk: '>=3.0.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  flutter_bloc: ^8.1.3
  equatable: ^2.0.5

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.0

flutter:
  uses-material-design: true
  
  assets:
    - assets/images/
    - assets/icons/
`;

        await fs.writeFile(path.join(projectPath, 'pubspec.yaml'), content);
    }

    /**
     * Generate main.dart
     */
    private async generateMain(
        featureName: string,
        projectPath: string,
    ): Promise<void> {
        const screenName = this.toPascalCase(featureName);
        const content = `import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'core/theme/app_theme.dart';
import 'features/${featureName}/bloc/${featureName}_bloc.dart';
import 'features/${featureName}/view/${featureName}_screen.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Flutter Generated App',
      theme: AppTheme.lightTheme,
      home: BlocProvider(
        create: (context) => ${screenName}Bloc(),
        child: const ${screenName}Screen(),
      ),
    );
  }
}
`;

        await fs.writeFile(path.join(projectPath, 'lib', 'main.dart'), content);
    }

    /**
     * Generate README
     */
    private async generateReadme(
        projectName: string,
        projectPath: string,
    ): Promise<void> {
        const content = `# ${projectName}

A Flutter project generated from Figma design using BLoC pattern and Clean Architecture.

## 🚀 Getting Started

### Prerequisites
- Flutter SDK ≥ 3.0.0
- Dart SDK ≥ 3.0.0

### Installation

1. **Install dependencies**
\`\`\`bash
flutter pub get
\`\`\`

2. **Run the app**
\`\`\`bash
flutter run
\`\`\`

3. **Run tests**
\`\`\`bash
flutter test
\`\`\`

## 📁 Project Structure

\`\`\`
lib/
├── core/
│   ├── theme/           # Design tokens (colors, typography, spacing)
│   ├── constants/       # App constants
│   └── utils/           # Utility functions
│
├── features/
│   └── <feature>/
│       ├── bloc/        # BLoC state management
│       ├── view/        # Screen widgets
│       └── widgets/     # Reusable widgets
│
└── main.dart
\`\`\`

## 🎨 Design Tokens

All design tokens are extracted from Figma and stored in:
- \`lib/core/theme/app_colors.dart\` - Color palette
- \`lib/core/theme/app_text_styles.dart\` - Typography system
- \`lib/core/theme/app_spacing.dart\` - Spacing values
- \`lib/core/theme/app_radius.dart\` - Border radius values

⚠️ **Never use hard-coded values in widgets. Always reference design tokens.**

## 🧩 BLoC Pattern

This project uses \`flutter_bloc\` for state management:
- \`*_bloc.dart\` - Business logic container
- \`*_event.dart\` - Events triggered by UI
- \`*_state.dart\` - UI states

**TODO:** Implement business logic in BLoC handlers.

## ⚠️ Important Notes

1. **Generated Code**: This project was automatically generated. Some features may need manual implementation.

2. **TODO Markers**: Search for \`// TODO:\` comments throughout the codebase to find areas requiring implementation.

3. **Business Logic**: No business logic (API calls, validation, etc.) was generated. You must implement these yourself.

4. **Testing**: Write tests for your business logic and UI components.

## 📚 Resources

- [Flutter Documentation](https://docs.flutter.dev/)
- [BLoC Library](https://bloclibrary.dev/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

## 🤝 Contributing

Feel free to modify and extend this generated code to fit your needs.

---

**Generated by Figma → Flutter (BLoC) Code Generation Platform**
`;

        await fs.writeFile(path.join(projectPath, 'README.md'), content);
    }

    /**
     * Convert string to PascalCase
     */
    private toPascalCase(str: string): string {
        return str
            .split(/[-_]/)
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join('');
    }
}
