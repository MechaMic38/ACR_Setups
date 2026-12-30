// =========================================================================
// This is the type for a game version. It specifies its name and its
// auto-incrementing number.
//
// It holds a reference for the setup definition used in the current version.
// ==========================================================================

export interface GameVersion {
    id: string;
    number: number;
    name: string;
    releasedAt: string;
    setupDefinitionId: string;
    isCurrent: boolean;
}
