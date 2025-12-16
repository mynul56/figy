import { Injectable } from '@nestjs/common';

export interface DesignTokens {
    colors: ColorToken[];
    typography: TypographyToken[];
    spacing: SpacingToken[];
    borderRadius: BorderRadiusToken[];
}

export interface ColorToken {
    name: string;
    value: string; // hex color
    dartName: string;
}

export interface TypographyToken {
    name: string;
    fontFamily: string;
    fontSize: number;
    fontWeight: string;
    lineHeight: number;
    dartName: string;
}

export interface SpacingToken {
    name: string;
    value: number;
    dartName: string;
}

export interface BorderRadiusToken {
    name: string;
    value: number;
    dartName: string;
}

/**
 * Token Parser Service
 * 
 * Extracts design tokens from Figma JSON:
 * - Colors from paint styles
 * - Typography from text styles
 * - Spacing from auto layout
 * - Border radius from corner radius
 * 
 * Reference: https://www.w3.org/community/design-tokens/
 */
@Injectable()
export class TokenParserService {
    /**
     * Parse all design tokens from Figma file JSON
     */
    parseTokens(figmaJson: any): DesignTokens {
        return {
            colors: this.extractColors(figmaJson),
            typography: this.extractTypography(figmaJson),
            spacing: this.extractSpacing(figmaJson),
            borderRadius: this.extractBorderRadius(figmaJson),
        };
    }

    /**
     * Extract color tokens from Figma styles
     */
    private extractColors(figmaJson: any): ColorToken[] {
        const colors: ColorToken[] = [];
        const styles = figmaJson.styles || {};

        // Extract from color styles
        for (const [styleId, styleData] of Object.entries(styles)) {
            const style = styleData as any;
            if (style.styleType === 'FILL') {
                const colorName = this.sanitizeName(style.name);
                colors.push({
                    name: style.name,
                    value: this.rgbaToHex(style.fills?.[0]?.color || {}),
                    dartName: this.toDartConstant(colorName),
                });
            }
        }

        // Also extract colors from document nodes
        const documentColors = this.extractColorsFromNodes(
            figmaJson.document?.children || [],
        );
        colors.push(...documentColors);

        return this.deduplicateColors(colors);
    }

    /**
     * Extract colors from node tree
     */
    private extractColorsFromNodes(nodes: any[]): ColorToken[] {
        const colors: ColorToken[] = [];
        const colorMap = new Map<string, number>();

        const traverse = (node: any) => {
            // Extract fill colors
            if (node.fills) {
                for (const fill of node.fills) {
                    if (fill.type === 'SOLID' && fill.color) {
                        const hex = this.rgbaToHex(fill.color);
                        colorMap.set(hex, (colorMap.get(hex) || 0) + 1);
                    }
                }
            }

            // Extract stroke colors
            if (node.strokes) {
                for (const stroke of node.strokes) {
                    if (stroke.type === 'SOLID' && stroke.color) {
                        const hex = this.rgbaToHex(stroke.color);
                        colorMap.set(hex, (colorMap.get(hex) || 0) + 1);
                    }
                }
            }

            // Recurse children
            if (node.children) {
                node.children.forEach(traverse);
            }
        };

        nodes.forEach(traverse);

        // Convert to tokens (only frequently used colors)
        let colorIndex = 1;
        for (const [hex, count] of colorMap.entries()) {
            if (count >= 2) {
                // Used at least twice
                colors.push({
                    name: `Color ${colorIndex}`,
                    value: hex,
                    dartName: `color${colorIndex}`,
                });
                colorIndex++;
            }
        }

        return colors;
    }

    /**
     * Extract typography tokens from text styles
     */
    private extractTypography(figmaJson: any): TypographyToken[] {
        const typography: TypographyToken[] = [];
        const styles = figmaJson.styles || {};

        for (const [styleId, styleData] of Object.entries(styles)) {
            const style = styleData as any;
            if (style.styleType === 'TEXT') {
                const typeName = this.sanitizeName(style.name);
                typography.push({
                    name: style.name,
                    fontFamily: style.fontFamily || 'Roboto',
                    fontSize: style.fontSize || 14,
                    fontWeight: this.mapFontWeight(style.fontWeight),
                    lineHeight: style.lineHeightPx || style.fontSize * 1.2,
                    dartName: this.toDartConstant(typeName),
                });
            }
        }

        return typography;
    }

    /**
     * Extract spacing tokens from auto layout
     */
    private extractSpacing(figmaJson: any): SpacingToken[] {
        const spacingSet = new Set<number>();

        const traverse = (node: any) => {
            // Padding
            if (node.paddingLeft) spacingSet.add(node.paddingLeft);
            if (node.paddingRight) spacingSet.add(node.paddingRight);
            if (node.paddingTop) spacingSet.add(node.paddingTop);
            if (node.paddingBottom) spacingSet.add(node.paddingBottom);

            // Item spacing (gap between children)
            if (node.itemSpacing) spacingSet.add(node.itemSpacing);

            if (node.children) {
                node.children.forEach(traverse);
            }
        };

        (figmaJson.document?.children || []).forEach(traverse);

        // Convert to tokens with 4px grid
        const spacingArray = Array.from(spacingSet)
            .filter((v) => v > 0 && v % 4 === 0) // Only multiples of 4
            .sort((a, b) => a - b);

        return spacingArray.map((value, index) => ({
            name: `Spacing ${index + 1}`,
            value,
            dartName: `spacing${value}`,
        }));
    }

    /**
     * Extract border radius tokens
     */
    private extractBorderRadius(figmaJson: any): BorderRadiusToken[] {
        const radiusSet = new Set<number>();

        const traverse = (node: any) => {
            if (node.cornerRadius) {
                radiusSet.add(node.cornerRadius);
            }

            if (node.children) {
                node.children.forEach(traverse);
            }
        };

        (figmaJson.document?.children || []).forEach(traverse);

        const radiusArray = Array.from(radiusSet)
            .filter((v) => v > 0)
            .sort((a, b) => a - b);

        return radiusArray.map((value, index) => ({
            name: `Radius ${index + 1}`,
            value,
            dartName: `radius${value}`,
        }));
    }

    /**
     * Convert RGBA to Hex
     */
    private rgbaToHex(color: any): string {
        const r = Math.round((color.r || 0) * 255);
        const g = Math.round((color.g || 0) * 255);
        const b = Math.round((color.b || 0) * 255);
        const a = color.a !== undefined ? Math.round(color.a * 255) : 255;

        if (a === 255) {
            return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase();
        } else {
            return `#${a.toString(16).padStart(2, '0')}${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase();
        }
    }

    /**
     * Map Figma font weight to Flutter FontWeight
     */
    private mapFontWeight(weight: string | number): string {
        const weightMap: Record<string, string> = {
            Thin: 'w100',
            'Extra Light': 'w200',
            Light: 'w300',
            Regular: 'w400',
            Medium: 'w500',
            'Semi Bold': 'w600',
            Bold: 'w700',
            'Extra Bold': 'w800',
            Black: 'w900',
        };

        if (typeof weight === 'number') {
            return `w${weight}`;
        }

        return weightMap[weight] || 'w400';
    }

    /**
     * Sanitize name for Dart
     */
    private sanitizeName(name: string): string {
        return name
            .replace(/[^a-zA-Z0-9]/g, '_')
            .replace(/_+/g, '_')
            .replace(/^_|_$/g, '');
    }

    /**
     * Convert to Dart constant name
     */
    private toDartConstant(name: string): string {
        return name.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    }

    /**
     * Deduplicate colors by hex value
     */
    private deduplicateColors(colors: ColorToken[]): ColorToken[] {
        const map = new Map<string, ColorToken>();
        for (const color of colors) {
            if (!map.has(color.value)) {
                map.set(color.value, color);
            }
        }
        return Array.from(map.values());
    }
}
