export type GameVersionImportStatus =
    | 'pending'
    | 'processing'
    | 'validated'
    | 'completed'
    | 'failed';

export interface GameVersionImport {
    id: string;
    status: GameVersionImportStatus;
    filename: string;
    file_size: number;
    created_at: string;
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
