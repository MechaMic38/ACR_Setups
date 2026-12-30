import type { SettingValue } from './setup';
import type { TirePosition } from './setup-blueprint';

// =========================================================================
// This is the type for the setup revision.
// It contains a full analysis of the setup current configuration with respect
// to a new setup blueprint that might have been tied to the corresponding
// vehicle (after a version update), highliting any problem that prevent
// automatic compatibility.
// ==========================================================================

export type SetupRevisionStatus =
    'compatible' | 'incompatible' | 'new' | 'removed' | 'missing';

export interface SetupRevisionFieldAnalysis {
    value: SettingValue | null;
    status: SetupRevisionStatus;
    errors: string[];
}

export interface SetupRevisionAnalysis {
    tires: Partial<Record<TirePosition, SetupRevisionFieldAnalysis>>;
    settings: Record<string, SetupRevisionFieldAnalysis>;
    compatible?: boolean;
    reasons?: string[];
}
