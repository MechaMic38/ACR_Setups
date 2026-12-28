export type * from './auth';
export type * from './navigation';
export type * from './ui';

// ===========================================================================
// This are the types for the application. They are used to define the
// structure of the data returned by the API and the data used in the
// application.
// ===========================================================================

export interface Category {
    id: string;
    name: string;
}

export interface Location {
    id: string;
    name: string;
    description: string;
    surfaceType: string;
    presetSurfaceType: string;
    tireCompoundIds: string[];
    tires?: Tire[];
    imgBannerPath: string;
    imgBgPath: string;
}

export interface Manufacturer {
    id: string;
    name: string;
    imgPath: string;
}

export interface User {
    id: string;
    username: string;
    email: string;
    role: string;
}

export interface Vehicle {
    id: string;
    name: string;
    manufacturer: Manufacturer;
    category: Category;
    imgPath: string;
}

export interface Tire {
    id: string;
    name: string;
    description: string;
    type: string;
    surfaceConditions: string[];
}

// =========================================================================
// This is the type for the setup definition.
// The setup definition is used to define the structure of the setup configuration,
// including the settings, groups, and symmetrical settings.
// ==========================================================================

export interface DefinitionSetting {
    key: string;
    name: string | null;
    description: string | null;
    unit: string | null;
}

export interface DefinitionGroupSetting {
    kind: 'setting';
    path: string;
}

export interface DefinitionGroup {
    kind: 'group';
    key: string;
    name: string;
    description: string | null;
    children: (DefinitionGroupSetting | DefinitionGroup)[];
}

export interface DefinitionSymmetricalSetting {
    a: string;
    b: string;
}

export interface SetupDefinition {
    id: string;
    settings: Record<string, DefinitionSetting>;
    groups: DefinitionGroup[];
    symmetricalSettings: DefinitionSymmetricalSetting[];
}

// ==========================================================================
// This is the type for the setup blueprint and configuration.
// The blueprint defines the rules for each parameter, including the min and
// max values, default value, and steps.
// The configuration defines the actual values for each parameter.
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

export type SettingValue = number | boolean | string;

export interface SetupConfiguration {
    id: string;
    tires: Partial<Record<TirePosition, string>>;
    settings: Record<string, SettingValue>;
}

export interface Setup {
    id: string;
    title: string;
    description?: string;
    surfaceCondition: string;
    createdAt: string;
    vehicle: Vehicle;
    location: Location;
    user: User;
    configuration?: SetupConfiguration;
    needsRevision: boolean;
    permissions: {
        update: boolean;
        delete: boolean;
    };
}

// ==========================================================================
// This is the type for the paginated data returned by the API. It includes
// the data, links, and meta information for pagination.
// ==========================================================================

export interface PaginationLinks {
    first?: string;
    last?: string;
    prev?: string;
    next?: string;
}

export interface MetaLinks {
    url?: string;
    label: string;
    active: boolean;
}

export interface PaginationMeta {
    current_page: number;
    from: number;
    last_page: number;
    links: MetaLinks[];
    path: string;
    per_page: number;
    to: number;
    total: number;
}

export type PaginatedData<T = any> = {
    data: T[];
    links: PaginationLinks;
    meta: PaginationMeta;
};

// ==========================================================================
// This is the type for the page props that are passed to the page components
// in the Laravel application. It includes the auth user and flash messages.
// ==========================================================================

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
};
