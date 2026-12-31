// ===========================================================================
// These are the types for the game version import archives.
// They contain the status and stages of the import process, as well as the
// statistics, warning and errors tied to the dry-run, and all related
// timestamps.
// ===========================================================================

export type GameVersionImportStatus =
    | 'pending'
    | 'processing'
    | 'validated'
    | 'completed'
    | 'failed';

export type GameVersionImportStage =
    | 'validation'
    | 'import'
    | null;

export interface GameVersionImport {
    id: string;
    status: GameVersionImportStatus;

    filename: string;
    file_size: number;
    archiveAvailable: boolean;
    archiveDeletedAt: string | null;

    version: {
        name: string;
        number: number;
    } | null;

    processingStage: GameVersionImportStage;
    failedStage: GameVersionImportStage;

    uploadedBy: string | null;

    startedAt: string | null;
    validatedAt: string | null;
    completedAt: string | null;
    createdAt: string;
}

export interface GameVersionImportDetails extends GameVersionImport {
    errors: string[];
    warnings: string[];
    stats: Record<string, number>;
}

export interface GameVersionImportReport {
    id: string;
    status: GameVersionImportStatus;

    version: {
        name: string;
        number: number;
    };

    warnings: string[];
    stats: Record<string, number>;
    errors?: string[];

    validatedAt?: string;
    completedAt?: string;
}

export interface ApiResponse<T> {
    message?: string;
    data: T;
}
