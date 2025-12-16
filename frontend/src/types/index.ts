export interface Job {
    id: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    progress: number;
    errorMessage?: string;
    outputPath?: string;
    startedAt?: string;
    completedAt?: string;
    createdAt: string;
    figmaFile: {
        fileKey: string;
        fileName: string;
    } | null;
}

export interface FigmaFile {
    id: string;
    fileKey: string;
    fileName: string;
    lastSyncedAt: string;
}
