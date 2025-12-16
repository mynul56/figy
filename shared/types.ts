export interface FigmaFile {
    id: string;
    fileKey: string;
    fileName: string;
    fileUrl?: string;
    rawJson: Record<string, any>;
    parsedTokens?: Record<string, any>;
    lastSyncedAt: Date;
    userId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface GenerationJob {
    id: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    progress: number;
    errorMessage?: string;
    generationOptions: Record<string, any>;
    outputPath?: string;
    startedAt?: Date;
    completedAt?: Date;
    userId: string;
    figmaFileId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface DesignToken {
    colors: ColorToken[];
    typography: TypographyToken[];
    spacing: SpacingToken[];
    borderRadius: BorderRadiusToken[];
}

export interface ColorToken {
    name: string;
    value: string;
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
