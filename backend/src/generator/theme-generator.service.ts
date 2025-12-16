import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs/promises';
import { DesignTokens } from '../parser/token-parser.service';

/**
 * Theme Generator Service
 * 
 * Generates Flutter theme files from design tokens:
 * - app_colors.dart
 * - app_text_styles.dart
 * - app_spacing.dart
 * - app_radius.dart
 * - app_theme.dart
 */
@Injectable()
export class ThemeGeneratorService {
    /**
     * Generate all theme files
     */
    async generateThemeFiles(
        tokens: DesignTokens,
        projectPath: string,
    ): Promise<void> {
        const themePath = path.join(projectPath, 'lib', 'core', 'theme');
        await fs.mkdir(themePath, { recursive: true });

        await this.generateColorsFile(tokens.colors, themePath);
        await this.generateTextStylesFile(tokens.typography, themePath);
        await this.generateSpacingFile(tokens.spacing, themePath);
        await this.generateRadiusFile(tokens.borderRadius, themePath);
        await this.generateThemeFile(themePath);
    }

    /**
     * Generate app_colors.dart
     */
    private async generateColorsFile(
        colors: any[],
        themePath: string,
    ): Promise<void> {
        const colorEntries = colors.map(
            (c) => `  static const ${c.dartName} = Color(0x${c.value.replace('#', '')});`,
        );

        const content = `import 'package:flutter/material.dart';

/// App Color Palette
/// 
/// All colors extracted from Figma design tokens.
/// DO NOT use hard-coded color values in widgets.
class AppColors {
${colorEntries.join('\n')}

  // Semantic colors (TODO: Map to design tokens)
  static const primary = Color(0xFF6200EE);
  static const secondary = Color(0xFF03DAC6);
  static const error = Color(0xFFB00020);
  static const background = Color(0xFFFFFFFF);
  static const surface = Color(0xFFFFFFFF);
  static const onPrimary = Color(0xFFFFFFFF);
  static const onSecondary = Color(0xFF000000);
  static const onBackground = Color(0xFF000000);
  static const onSurface = Color(0xFF000000);
  static const onError = Color(0xFFFFFFFF);
}
`;

        await fs.writeFile(path.join(themePath, 'app_colors.dart'), content);
    }

    /**
     * Generate app_text_styles.dart
     */
    private async generateTextStylesFile(
        typography: any[],
        themePath: string,
    ): Promise<void> {
        const styleEntries = typography.map(
            (t) => `  static const ${t.dartName} = TextStyle(
    fontFamily: '${t.fontFamily}',
    fontSize: ${t.fontSize},
    fontWeight: FontWeight.${t.fontWeight},
    height: ${(t.lineHeight / t.fontSize).toFixed(2)},
  );`,
        );

        const content = `import 'package:flutter/material.dart';

/// App Text Styles
/// 
/// All typography extracted from Figma text styles.
/// DO NOT use hard-coded text styles in widgets.
class AppTextStyles {
${styleEntries.join('\n\n')}

  // TODO: Map these to your design tokens
  static const heading1 = TextStyle(fontSize: 32, fontWeight: FontWeight.bold);
  static const heading2 = TextStyle(fontSize: 24, fontWeight: FontWeight.bold);
  static const body1 = TextStyle(fontSize: 16, fontWeight: FontWeight.normal);
  static const body2 = TextStyle(fontSize: 14, fontWeight: FontWeight.normal);
  static const caption = TextStyle(fontSize: 12, fontWeight: FontWeight.normal);
}
`;

        await fs.writeFile(path.join(themePath, 'app_text_styles.dart'), content);
    }

    /**
     * Generate app_spacing.dart
     */
    private async generateSpacingFile(
        spacing: any[],
        themePath: string,
    ): Promise<void> {
        const spacingEntries = spacing.map(
            (s) => `  static const double ${s.dartName} = ${s.value};`,
        );

        const content = `/// App Spacing System
/// 
/// All spacing values extracted from Figma auto layout.
/// DO NOT use hard-coded spacing values in widgets.
class AppSpacing {
${spacingEntries.join('\n')}

  // Standard spacing scale (8pt grid)
  static const double xs = 4.0;
  static const double sm = 8.0;
  static const double md = 16.0;
  static const double lg = 24.0;
  static const double xl = 32.0;
  static const double xxl = 48.0;
}
`;

        await fs.writeFile(path.join(themePath, 'app_spacing.dart'), content);
    }

    /**
     * Generate app_radius.dart
     */
    private async generateRadiusFile(
        borderRadius: any[],
        themePath: string,
    ): Promise<void> {
        const radiusEntries = borderRadius.map(
            (r) => `  static const double ${r.dartName} = ${r.value};`,
        );

        const content = `/// App Border Radius Values
/// 
/// All border radius values extracted from Figma.
/// DO NOT use hard-coded radius values in widgets.
class AppRadius {
${radiusEntries.join('\n')}

  // Standard radius scale
  static const double none = 0.0;
  static const double sm = 4.0;
  static const double md = 8.0;
  static const double lg = 12.0;
  static const double xl = 16.0;
  static const double full = 999.0;
}
`;

        await fs.writeFile(path.join(themePath, 'app_radius.dart'), content);
    }

    /**
     * Generate app_theme.dart
     */
    private async generateThemeFile(themePath: string): Promise<void> {
        const content = `import 'package:flutter/material.dart';
import 'app_colors.dart';
import 'app_text_styles.dart';

/// App Theme Configuration
/// 
/// Combines all design tokens into Flutter ThemeData.
class AppTheme {
  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.light(
        primary: AppColors.primary,
        secondary: AppColors.secondary,
        error: AppColors.error,
        background: AppColors.background,
        surface: AppColors.surface,
        onPrimary: AppColors.onPrimary,
        onSecondary: AppColors.onSecondary,
        onBackground: AppColors.onBackground,
        onSurface: AppColors.onSurface,
        onError: AppColors.onError,
      ),
      textTheme: TextTheme(
        displayLarge: AppTextStyles.heading1,
        displayMedium: AppTextStyles.heading2,
        bodyLarge: AppTextStyles.body1,
        bodyMedium: AppTextStyles.body2,
        bodySmall: AppTextStyles.caption,
      ),
      // TODO: Configure more theme properties
      // - buttonTheme
      // - inputDecorationTheme
      // - appBarTheme
      // etc.
    );
  }

  static ThemeData get darkTheme {
    // TODO: Implement dark theme
    return lightTheme;
  }
}
`;

        await fs.writeFile(path.join(themePath, 'app_theme.dart'), content);
    }
}
