import { Injectable } from '@nestjs/common';

export interface ComponentClassification {
    type: 'Button' | 'TextField' | 'Card' | 'AppBar' | 'ListItem' | 'Unknown';
    confidence: number;
    properties: Record<string, any>;
}

/**
 * Component Classifier Service
 * 
 * Uses heuristic-based detection to classify Figma components
 * into Flutter semantic widgets.
 * 
 * Rules:
 * - Rectangle + Text + OnTap → Button
 * - Column + TextFields → Form
 * - Image + Text → Card
 * - Icon + Badge → AppBar Action
 * 
 * NOTE: This is deterministic, NOT ML-based
 */
@Injectable()
export class ComponentClassifierService {
    /**
     * Classify a Figma node as a Flutter component
     */
    classify(node: any): ComponentClassification {
        // Button detection
        const buttonScore = this.detectButton(node);
        if (buttonScore.confidence > 0.7) {
            return { type: 'Button', ...buttonScore };
        }

        // TextField detection
        const textFieldScore = this.detectTextField(node);
        if (textFieldScore.confidence > 0.7) {
            return { type: 'TextField', ...textFieldScore };
        }

        // Card detection
        const cardScore = this.detectCard(node);
        if (cardScore.confidence > 0.7) {
            return { type: 'Card', ...cardScore };
        }

        // AppBar detection
        const appBarScore = this.detectAppBar(node);
        if (appBarScore.confidence > 0.7) {
            return { type: 'AppBar', ...appBarScore };
        }

        // ListItem detection
        const listItemScore = this.detectListItem(node);
        if (listItemScore.confidence > 0.7) {
            return { type: 'ListItem', ...listItemScore };
        }

        return {
            type: 'Unknown',
            confidence: 0,
            properties: {},
        };
    }

    /**
     * Detect Button pattern
     * Rules:
     * - Has rectangle/frame as background
     * - Contains text
     * - Has rounded corners
     * - Name contains "button", "btn", "cta"
     */
    private detectButton(node: any): {
        confidence: number;
        properties: Record<string, any>;
    } {
        let score = 0;
        const properties: Record<string, any> = {};

        // Check name
        const name = (node.name || '').toLowerCase();
        if (
            name.includes('button') ||
            name.includes('btn') ||
            name.includes('cta')
        ) {
            score += 0.4;
        }

        // Has background
        if (node.fills && node.fills.length > 0) {
            score += 0.2;
        }

        // Has text child
        const hasText = this.hasChildOfType(node, 'TEXT');
        if (hasText) {
            score += 0.3;
            properties.text = this.getTextContent(node);
        }

        // Has rounded corners
        if (node.cornerRadius && node.cornerRadius > 0) {
            score += 0.1;
            properties.borderRadius = node.cornerRadius;
        }

        return { confidence: score, properties };
    }

    /**
     * Detect TextField pattern
     * Rules:
     * - Rectangle with border/stroke
     * - Contains placeholder text or is empty
     * - Name contains "input", "field", "textfield"
     */
    private detectTextField(node: any): {
        confidence: number;
        properties: Record<string, any>;
    } {
        let score = 0;
        const properties: Record<string, any> = {};

        const name = (node.name || '').toLowerCase();
        if (
            name.includes('input') ||
            name.includes('field') ||
            name.includes('textfield')
        ) {
            score += 0.5;
        }

        // Has stroke/border
        if (node.strokes && node.strokes.length > 0) {
            score += 0.3;
        }

        // Has placeholder text
        const textChild = this.findChildOfType(node, 'TEXT');
        if (textChild) {
            score += 0.2;
            properties.hintText = textChild.characters || '';
        }

        return { confidence: score, properties };
    }

    /**
     * Detect Card pattern
     * Rules:
     * - Has shadow/elevation
     * - Contains image + text
     * - Has padding
     * - Name contains "card"
     */
    private detectCard(node: any): {
        confidence: number;
        properties: Record<string, any>;
    } {
        let score = 0;
        const properties: Record<string, any> = {};

        const name = (node.name || '').toLowerCase();
        if (name.includes('card')) {
            score += 0.4;
        }

        // Has shadow
        if (node.effects && node.effects.some((e: any) => e.type === 'DROP_SHADOW')) {
            score += 0.2;
            properties.elevation = 4;
        }

        // Has image
        if (this.hasChildWithImage(node)) {
            score += 0.2;
        }

        // Has text
        if (this.hasChildOfType(node, 'TEXT')) {
            score += 0.2;
        }

        return { confidence: score, properties };
    }

    /**
     * Detect AppBar pattern
     * Rules:
     * - Horizontal layout at top
     * - Contains title text
     * - Has back button or menu icon
     * - Name contains "appbar", "header", "navbar"
     */
    private detectAppBar(node: any): {
        confidence: number;
        properties: Record<string, any>;
    } {
        let score = 0;
        const properties: Record<string, any> = {};

        const name = (node.name || '').toLowerCase();
        if (
            name.includes('appbar') ||
            name.includes('header') ||
            name.includes('navbar')
        ) {
            score += 0.5;
        }

        // Horizontal layout
        if (node.layoutMode === 'HORIZONTAL') {
            score += 0.2;
        }

        // Has title text
        const textChild = this.findChildOfType(node, 'TEXT');
        if (textChild) {
            score += 0.2;
            properties.title = textChild.characters || '';
        }

        // Has icon
        if (this.hasChildOfType(node, 'VECTOR')) {
            score += 0.1;
        }

        return { confidence: score, properties };
    }

    /**
     * Detect ListItem pattern
     * Rules:
     * - Horizontal layout
     * - Has leading icon/image
     * - Has title + subtitle text
     * - Name contains "list", "item", "tile"
     */
    private detectListItem(node: any): {
        confidence: number;
        properties: Record<string, any>;
    } {
        let score = 0;
        const properties: Record<string, any> = {};

        const name = (node.name || '').toLowerCase();
        if (
            name.includes('list') ||
            name.includes('item') ||
            name.includes('tile')
        ) {
            score += 0.4;
        }

        // Horizontal layout
        if (node.layoutMode === 'HORIZONTAL') {
            score += 0.2;
        }

        // Has multiple text nodes
        const textNodes = this.findAllChildrenOfType(node, 'TEXT');
        if (textNodes.length >= 2) {
            score += 0.3;
            properties.title = textNodes[0].characters || '';
            properties.subtitle = textNodes[1].characters || '';
        }

        // Has leading icon/image
        if (
            this.hasChildOfType(node, 'VECTOR') ||
            this.hasChildWithImage(node)
        ) {
            score += 0.1;
        }

        return { confidence: score, properties };
    }

    /**
     * Helper: Check if node has child of type
     */
    private hasChildOfType(node: any, type: string): boolean {
        if (!node.children) return false;
        return node.children.some((child: any) => child.type === type);
    }

    /**
     * Helper: Find first child of type
     */
    private findChildOfType(node: any, type: string): any | null {
        if (!node.children) return null;
        return node.children.find((child: any) => child.type === type) || null;
    }

    /**
     * Helper: Find all children of type
     */
    private findAllChildrenOfType(node: any, type: string): any[] {
        if (!node.children) return [];
        const results: any[] = [];

        const traverse = (n: any) => {
            if (n.type === type) results.push(n);
            if (n.children) {
                n.children.forEach(traverse);
            }
        };

        node.children.forEach(traverse);
        return results;
    }

    /**
     * Helper: Check if node has image
     */
    private hasChildWithImage(node: any): boolean {
        if (!node.children) return false;

        const traverse = (n: any): boolean => {
            if (n.fills?.some((fill: any) => fill.type === 'IMAGE')) {
                return true;
            }
            if (n.children) {
                return n.children.some(traverse);
            }
            return false;
        };

        return node.children.some(traverse);
    }

    /**
     * Helper: Get text content from node
     */
    private getTextContent(node: any): string {
        const textNode = this.findChildOfType(node, 'TEXT');
        return textNode?.characters || '';
    }
}
