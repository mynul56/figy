import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs/promises';
import { FlutterWidget } from '../parser/layout-mapper.service';
import { LayoutMapperService } from '../parser/layout-mapper.service';
import { ComponentClassifierService } from '../parser/component-classifier.service';

/**
 * Widget Generator Service
 * 
 * Generates Flutter widget files from Figma nodes.
 * Uses layout mapper and component classifier.
 */
@Injectable()
export class WidgetGeneratorService {
    /**
     * Generate widgets for a feature
     */
    async generateWidgets(
        rootNode: any,
        featureName: string,
        projectPath: string,
        layoutMapper: LayoutMapperService,
        componentClassifier: ComponentClassifierService,
    ): Promise<void> {
        const viewPath = path.join(
            projectPath,
            'lib',
            'features',
            featureName,
            'view',
        );
        await fs.mkdir(viewPath, { recursive: true });

        const pascalName = this.toPascalCase(featureName);

        // Generate main screen
        await this.generateScreenFile(
            rootNode,
            pascalName,
            featureName,
            viewPath,
            layoutMapper,
        );

        // Generate widget files
        const widgetsPath = path.join(
            projectPath,
            'lib',
            'features',
            featureName,
            'widgets',
        );
        await fs.mkdir(widgetsPath, { recursive: true });
    }

    /**
     * Generate *_screen.dart
     */
    private async generateScreenFile(
        rootNode: any,
        pascalName: string,
        featureName: string,
        viewPath: string,
        layoutMapper: LayoutMapperService,
    ): Promise<void> {
        // Map root node to widget tree
        const widgetTree = layoutMapper.mapNodeToWidget(rootNode);

        // Generate widget code
        const widgetCode = this.widgetToCode(widgetTree, 4);

        const content = `import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../bloc/${featureName}_bloc.dart';

/// ${pascalName} Screen
/// 
/// Main screen for ${pascalName} feature.
/// Uses ${pascalName}Bloc for state management.
class ${pascalName}Screen extends StatelessWidget {
  const ${pascalName}Screen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('${pascalName}'),
      ),
      body: BlocBuilder<${pascalName}Bloc, ${pascalName}State>(
        builder: (context, state) {
          // TODO: Handle different states
          if (state is ${pascalName}Loading) {
            return const Center(child: CircularProgressIndicator());
          }
          
          return ${widgetCode};
        },
      ),
    );
  }
}
`;

        await fs.writeFile(
            path.join(viewPath, `${featureName}_screen.dart`),
            content,
        );
    }

    /**
     * Convert FlutterWidget to Dart code
     */
    private widgetToCode(widget: FlutterWidget | null, indent: number): string {
        if (!widget) {
            return 'Container()';
        }

        const indentStr = ' '.repeat(indent);
        const { type, properties, children } = widget;

        switch (type) {
            case 'Column':
            case 'Row':
                return this.generateColumnRow(type, properties, children, indent);

            case 'Container':
                return this.generateContainer(properties, indent);

            case 'Text':
                return this.generateText(properties, indent);

            case 'Padding':
                return this.generatePadding(properties, children, indent);

            case 'SizedBox':
                return this.generateSizedBox(properties, indent);

            case 'Image':
                return this.generateImage(properties, indent);

            case 'Stack':
                return this.generateStack(children, indent);

            default:
                return `${indentStr}Container() // TODO: Implement ${type}`;
        }
    }

    /**
     * Generate Column or Row
     */
    private generateColumnRow(
        type: string,
        properties: any,
        children: FlutterWidget[] | undefined,
        indent: number,
    ): string {
        const indentStr = ' '.repeat(indent);
        const childIndentStr = ' '.repeat(indent + 2);

        const childrenCode = children
            ?.map((child) => this.widgetToCode(child, indent + 2))
            .join(',\n') || '';

        return `${indentStr}${type}(
${childIndentStr}mainAxisAlignment: ${properties.mainAxisAlignment || 'MainAxisAlignment.start'},
${childIndentStr}crossAxisAlignment: ${properties.crossAxisAlignment || 'CrossAxisAlignment.start'},
${childIndentStr}children: [
${childrenCode}
${childIndentStr}],
${indentStr})`;
    }

    /**
     * Generate Container
     */
    private generateContainer(properties: any, indent: number): string {
        const indentStr = ' '.repeat(indent);
        const props: string[] = [];

        if (properties.width) props.push(`width: ${properties.width}`);
        if (properties.height) props.push(`height: ${properties.height}`);

        if (properties.decoration) {
            const dec = properties.decoration;
            const decorationProps: string[] = [];
            if (dec.color) decorationProps.push(`color: ${dec.color}`);
            if (dec.borderRadius)
                decorationProps.push(
                    `borderRadius: BorderRadius.circular(${dec.borderRadius})`,
                );

            props.push(
                `decoration: BoxDecoration(${decorationProps.join(', ')})`,
            );
        }

        const propsStr = props.length > 0 ? '\n  ' + props.join(',\n  ') + ',\n' : '';

        return `${indentStr}Container(${propsStr})`;
    }

    /**
     * Generate Text
     */
    private generateText(properties: any, indent: number): string {
        const indentStr = ' '.repeat(indent);
        const text = properties.text || '';

        if (properties.style) {
            const style = properties.style;
            const styleProps: string[] = [];
            if (style.fontSize) styleProps.push(`fontSize: ${style.fontSize}`);
            if (style.fontWeight) styleProps.push(`fontWeight: FontWeight.${style.fontWeight}`);
            if (style.color) styleProps.push(`color: ${style.color}`);

            return `${indentStr}Text('${text}', style: TextStyle(${styleProps.join(', ')}))`;
        }

        return `${indentStr}Text('${text}')`;
    }

    /**
     * Generate Padding
     */
    private generatePadding(
        properties: any,
        children: FlutterWidget[] | undefined,
        indent: number,
    ): string {
        const indentStr = ' '.repeat(indent);
        const child = children?.[0];
        const childCode = child ? this.widgetToCode(child, indent + 2) : 'Container()';

        return `${indentStr}Padding(
  padding: ${properties.padding},
  child: ${childCode},
)`;
    }

    /**
     * Generate SizedBox
     */
    private generateSizedBox(properties: any, indent: number): string {
        const indentStr = ' '.repeat(indent);
        const props: string[] = [];

        if (properties.width) props.push(`width: ${properties.width}`);
        if (properties.height) props.push(`height: ${properties.height}`);

        return `${indentStr}SizedBox(${props.join(', ')})`;
    }

    /**
     * Generate Image
     */
    private generateImage(properties: any, indent: number): string {
        const indentStr = ' '.repeat(indent);
        return `${indentStr}Image.asset('assets/images/placeholder.png', width: ${properties.width}, height: ${properties.height}) // TODO: Replace with actual image`;
    }

    /**
     * Generate Stack
     */
    private generateStack(
        children: FlutterWidget[] | undefined,
        indent: number,
    ): string {
        const indentStr = ' '.repeat(indent);
        const childIndentStr = ' '.repeat(indent + 2);

        const childrenCode = children
            ?.map((child) => this.widgetToCode(child, indent + 2))
            .join(',\n') || '';

        return `${indentStr}Stack(
${childIndentStr}children: [
${childrenCode}
${childIndentStr}],
${indentStr})`;
    }

    /**
     * Convert to PascalCase
     */
    private toPascalCase(str: string): string {
        return str
            .split(/[-_]/)
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join('');
    }
}
