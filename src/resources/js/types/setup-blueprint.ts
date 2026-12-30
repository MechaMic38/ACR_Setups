// ==========================================================================
// This is the type for the setup blueprint and configuration.
// The blueprint defines the rules for each parameter, including the min and
// max values, default value, and steps.
// ==========================================================================

export const BLUEPRINT_WILDCARD = '*';

export type TirePosition =
    'FrontLeft' | 'FrontRight' | 'RearLeft' | 'RearRight';

export interface BlueprintNumberSetting {
    type: 'integer' | 'float';
    range: {
        min: number;
        max: number;
        step: number;
    };
}

export interface BlueprintBooleanSetting {
    type: 'boolean';
    options: boolean[];
}

export type BlueprintDependency =
    | { source: 'tire'; position: TirePosition }
    | { source: 'setting'; key: string };
/**
 * Either a leaf list of options, or one level per entry in `depends_on`,
 * keyed by the value of that dependency (or BLUEPRINT_WILDCARD for "any").
 */

export type BlueprintOptionsTree =
    string[] | { [dependencyValue: string]: BlueprintOptionsTree };

export interface BlueprintDBSetSetting {
    type: 'database_reference_set';
    /** Absent or empty: `options` is a flat string[]. */
    depends_on?: BlueprintDependency[];
    options: BlueprintOptionsTree;
}

export type BlueprintSetting =
    BlueprintNumberSetting | BlueprintBooleanSetting | BlueprintDBSetSetting;

export interface SetupBlueprint {
    id: string;
    vehicleId: string;
    validFrom: number;
    validUntil: number;
    settings: Record<string, BlueprintSetting>;
}
