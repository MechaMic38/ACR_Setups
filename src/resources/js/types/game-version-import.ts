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

export interface CurrentGameVersion {
    id: string;
    number: number;
    name: string;
    released_at: string | null;
}

export interface GameVersionImport {
    id: string;
    status: GameVersionImportStatus;

    filename: string;
    file_size: number;
    archive_available: boolean;
    archive_deleted_at: string | null;

    version: {
        name: string;
        number: number;
    } | null;

    processing_stage: GameVersionImportStage;
    failed_stage: GameVersionImportStage;

    uploaded_by: string | null;

    started_at: string | null;
    validated_at: string | null;
    completed_at: string | null;
    created_at: string;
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

    validated_at?: string;
    completed_at?: string;
}

export interface ApiResponse<T> {
    message?: string;
    data: T;
}
