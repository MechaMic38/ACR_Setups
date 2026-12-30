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
