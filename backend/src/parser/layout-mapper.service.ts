import { Injectable } from '@nestjs/common';

export interface FlutterWidget {
    type: string;
    properties: Record<string, any>;
    children?: FlutterWidget[];
}

/**
 * Layout Mapper Service
 * 
 * Maps Figma Auto Layout to Flutter widgets:
 * - Vertical Auto Layout → Column
 * - Horizontal Auto Layout → Row
 * - Fixed positioning → Stack + Positioned
 * - Padding → Padding widget
 * - Spacing → SizedBox
 * 
 * Reference: https://help.figma.com/hc/en-us/articles/360040451373
 */
@Injectable()
export class LayoutMapperService {
    /**
     * Map Figma node to Flutter widget
     */
    mapNodeToWidget(node: any): FlutterWidget | null {
        switch (node.type) {
            case 'FRAME':
            case 'COMPONENT':
            case 'INSTANCE':
                return this.mapFrame(node);
            case 'TEXT':
                return this.mapText(node);
            case 'RECTANGLE':
            case 'ELLIPSE':
            case 'VECTOR':
                return this.mapShape(node);
            default:
                return null;
        }
    }

    /**
     * Map Frame (Auto Layout or Stack)
     */
    private mapFrame(node: any): FlutterWidget {
        const hasAutoLayout = node.layoutMode && node.layoutMode !== 'NONE';

        if (hasAutoLayout) {
            // Auto Layout → Column or Row
            const isVertical = node.layoutMode === 'VERTICAL';

            const children = (node.children || [])
                .map((child: any) => this.mapNodeToWidget(child))
                .filter((w: any) => w !== null);

            // Add spacing between children
            const childrenWithSpacing = this.addSpacing(
                children,
                node.itemSpacing || 0,
            );

            const widget: FlutterWidget = {
                type: isVertical ? 'Column' : 'Row',
                properties: {
                    mainAxisAlignment: this.mapMainAxisAlignment(node),
                    crossAxisAlignment: this.mapCrossAxisAlignment(node),
                },
                children: childrenWithSpacing,
            };

            // Wrap with Padding if needed
            if (this.hasPadding(node)) {
                return {
                    type: 'Padding',
                    properties: {
                        padding: this.extractPadding(node),
                    },
                    children: [widget],
                };
            }

            return widget;
        } else {
            // Absolute positioning → Stack
            const children = (node.children || [])
                .map((child: any) => this.mapNodeToWidget(child))
                .filter((w: any) => w !== null);

            return {
                type: 'Stack',
                properties: {
                    clipBehavior: 'Clip.none',
                },
                children,
            };
        }
    }

    /**
     * Map Text node
     */
    private mapText(node: any): FlutterWidget {
        return {
            type: 'Text',
            properties: {
                text: node.characters || '',
                style: {
                    fontSize: node.style?.fontSize || 14,
                    fontWeight: node.style?.fontWeight || 'normal',
                    color: node.fills?.[0]?.color
                        ? this.colorToFlutter(node.fills[0].color)
                        : 'Colors.black',
                },
            },
        };
    }

    /**
     * Map Shape (Rectangle, Ellipse, etc.)
     */
    private mapShape(node: any): FlutterWidget {
        const hasImage = node.fills?.some((fill: any) => fill.type === 'IMAGE');

        if (hasImage) {
            return {
                type: 'Image',
                properties: {
                    width: node.size?.x || node.absoluteBoundingBox?.width,
                    height: node.size?.y || node.absoluteBoundingBox?.height,
                    // Image URL will be filled during asset export
                },
            };
        }

        return {
            type: 'Container',
            properties: {
                width: node.size?.x || node.absoluteBoundingBox?.width,
                height: node.size?.y || node.absoluteBoundingBox?.height,
                decoration: {
                    color: node.fills?.[0]?.color
                        ? this.colorToFlutter(node.fills[0].color)
                        : 'Colors.grey',
                    borderRadius: node.cornerRadius || 0,
                },
            },
        };
    }

    /**
     * Add SizedBox spacing between children
     */
    private addSpacing(
        children: FlutterWidget[],
        spacing: number,
    ): FlutterWidget[] {
        if (spacing <= 0 || children.length <= 1) {
            return children;
        }

        const result: FlutterWidget[] = [];
        for (let i = 0; i < children.length; i++) {
            result.push(children[i]);
            if (i < children.length - 1) {
                result.push({
                    type: 'SizedBox',
                    properties: { height: spacing, width: spacing },
                });
            }
        }
        return result;
    }

    /**
     * Map Figma alignment to Flutter MainAxisAlignment
     */
    private mapMainAxisAlignment(node: any): string {
        const primary = node.primaryAxisAlignItems;
        switch (primary) {
            case 'MIN':
                return 'MainAxisAlignment.start';
            case 'CENTER':
                return 'MainAxisAlignment.center';
            case 'MAX':
                return 'MainAxisAlignment.end';
            case 'SPACE_BETWEEN':
                return 'MainAxisAlignment.spaceBetween';
            default:
                return 'MainAxisAlignment.start';
        }
    }

    /**
     * Map Figma alignment to Flutter CrossAxisAlignment
     */
    private mapCrossAxisAlignment(node: any): string {
        const counter = node.counterAxisAlignItems;
        switch (counter) {
            case 'MIN':
                return 'CrossAxisAlignment.start';
            case 'CENTER':
                return 'CrossAxisAlignment.center';
            case 'MAX':
                return 'CrossAxisAlignment.end';
            default:
                return 'CrossAxisAlignment.start';
        }
    }

    /**
     * Check if node has padding
     */
    private hasPadding(node: any): boolean {
        return (
            (node.paddingLeft && node.paddingLeft > 0) ||
            (node.paddingRight && node.paddingRight > 0) ||
            (node.paddingTop && node.paddingTop > 0) ||
            (node.paddingBottom && node.paddingBottom > 0)
        );
    }

    /**
     * Extract padding values
     */
    private extractPadding(node: any): string {
        const left = node.paddingLeft || 0;
        const right = node.paddingRight || 0;
        const top = node.paddingTop || 0;
        const bottom = node.paddingBottom || 0;

        if (left === right && right === top && top === bottom) {
            return `EdgeInsets.all(${left})`;
        } else {
            return `EdgeInsets.only(left: ${left}, right: ${right}, top: ${top}, bottom: ${bottom})`;
        }
    }

    /**
     * Convert Figma color to Flutter color
     */
    private colorToFlutter(color: any): string {
        const r = Math.round((color.r || 0) * 255);
        const g = Math.round((color.g || 0) * 255);
        const b = Math.round((color.b || 0) * 255);
        const a = color.a !== undefined ? Math.round(color.a * 255) : 255;
        return `Color.fromARGB(${a}, ${r}, ${g}, ${b})`;
    }
}
