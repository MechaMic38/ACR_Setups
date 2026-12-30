import type { SettingValue } from '@/types/setup';
import { BLUEPRINT_WILDCARD } from '@/types/setup-blueprint';
import type {
    BlueprintDBSetSetting,
    BlueprintDependency,
    SetupBlueprint,
    TirePosition,
} from '@/types/setup-blueprint';

/** The configuration payload edited by the setup creation page. */
export interface SetupConfigurationFormData {
    tires: Partial<Record<TirePosition, string>>;
    settings: Record<string, SettingValue>;
}

/** Values extracted from one vehicle's game setup preset. */
export type SetupPresetValues = Record<string, string | null>;

function isDatabaseSetting(
    setting: SetupBlueprint['settings'][string],
): setting is BlueprintDBSetSetting {
    return setting.type === 'database_reference_set';
}

function dependencyValue(
    dependency: BlueprintDependency,
    configuration: SetupConfigurationFormData,
): string | undefined {
    const value =
        dependency.source === 'tire'
            ? configuration.tires[dependency.position]
            : configuration.settings[dependency.key];

    return value === undefined || value === null || value === ''
        ? undefined
        : String(value);
}

/**
 * Resolves a DBSet's nested options tree by following depends_on in order.
 * At each level, an exact dependency match wins; '*' is the fallback.
 */
export function resolveDatabaseOptions(
    setting: BlueprintDBSetSetting,
    configuration: SetupConfigurationFormData,
): string[] {
    if (!setting.depends_on?.length) {
        return Array.isArray(setting.options) ? setting.options : [];
    }

    let node: BlueprintDBSetSetting['options'] = setting.options;

    for (const dependency of setting.depends_on) {
        if (Array.isArray(node)) return [];

        const value = dependencyValue(dependency, configuration);
        // A dependency must be selected before this control can be edited.
        if (value === undefined) return [];

        const next = node[value] ?? node[BLUEPRINT_WILDCARD];

        if (next === undefined) return [];
        node = next;
    }

    return Array.isArray(node) ? node : [];
}

type ChangedDependency =
    | { source: 'tire'; position: TirePosition }
    | { source: 'setting'; key: string };

/**
 * Gets all DBSet settings directly or transitively dependent on a changed
 * tire/setting. This is what makes tire -> disc -> caliper -> pads generic.
 */
function getDependentSettingKeys(
    blueprint: SetupBlueprint,
    changed: ChangedDependency,
): string[] {
    const result = new Set<string>();
    let changedInPass = true;

    while (changedInPass) {
        changedInPass = false;

        for (const [key, setting] of Object.entries(blueprint.settings)) {
            if (!isDatabaseSetting(setting) || result.has(key)) continue;

            const isAffected = (setting.depends_on ?? []).some((dependency) => {
                if (changed.source === 'tire') {
                    return (
                        (dependency.source === 'tire' &&
                            dependency.position === changed.position) ||
                        (dependency.source === 'setting' &&
                            result.has(dependency.key))
                    );
                }

                return (
                    dependency.source === 'setting' &&
                    (dependency.key === changed.key ||
                        result.has(dependency.key))
                );
            });

            if (isAffected) {
                result.add(key);
                changedInPass = true;
            }
        }
    }

    // Keep the blueprint's declaration order; normalization below makes
    // another pass when a parent setting was declared after its child.
    return [...result];
}

/**
 * Ensures each DBSet value is valid for its currently resolved options.
 * Missing/invalid values become the first available option. Settings whose
 * dependencies are not selected are omitted until those dependencies exist.
 */
function normalizeDatabaseSettings(
    blueprint: SetupBlueprint,
    configuration: SetupConfigurationFormData,
): SetupConfigurationFormData {
    const settings = { ...configuration.settings };
    const normalized = { ...configuration, settings };
    const databaseEntries = Object.entries(blueprint.settings).filter(
        ([, setting]) => isDatabaseSetting(setting),
    );

    // Repeated passes accommodate dependency chains regardless of object key
    // order (e.g. PadCompound may appear before Caliper in the blueprint).
    for (let pass = 0; pass <= databaseEntries.length; pass += 1) {
        let changed = false;

        for (const [key, rawSetting] of databaseEntries) {
            if (!isDatabaseSetting(rawSetting)) continue;

            const options = resolveDatabaseOptions(rawSetting, normalized);
            const currentValue = settings[key];

            if (options.length === 0) {
                if (currentValue !== undefined) {
                    delete settings[key];
                    changed = true;
                }
                continue;
            }

            if (
                currentValue === undefined ||
                !options.includes(String(currentValue))
            ) {
                settings[key] = options[0];
                changed = true;
            }
        }

        if (!changed) break;
    }

    return normalized;
}

/**
 * Parses the game's numeric and boolean preset values. Invalid or missing
 * values fall back to the blueprint defaults.
 */
function parsePresetNumber(
    value: string | null | undefined,
    min: number,
    max: number,
    integer: boolean,
): number | undefined {
    if (value === null || value === undefined) {
        return undefined;
    }

    const parsed = Number(value);
    if (
        !Number.isFinite(parsed) ||
        parsed < min ||
        parsed > max ||
        (integer && !Number.isInteger(parsed))
    ) {
        return undefined;
    }

    return parsed;
}

function parsePresetBoolean(
    value: string | null | undefined,
    options: boolean[],
): boolean | undefined {
    if (value === null || value === undefined) return undefined;

    const normalized = value.trim().toLowerCase();
    const parsed =
        normalized === 'true' || normalized === '1'
            ? true
            : normalized === 'false' || normalized === '0'
              ? false
              : undefined;

    return parsed !== undefined && options.includes(parsed)
        ? parsed
        : undefined;
}

/**
 * Applies preset values to DBSet settings once their dependency options can
 * be resolved. Repeated passes handle chains whose children appear before
 * their parents in the blueprint declaration.
 *
 * When a preset value is absent, null, or not valid for the resolved options,
 * the first available option is selected. Settings that still have no
 * available options (for example, because no tire is selected yet) stay unset.
 */
function applyPresetDatabaseSettings(
    blueprint: SetupBlueprint,
    configuration: SetupConfigurationFormData,
    preset?: SetupPresetValues,
    settingKeys?: Set<string>,
): SetupConfigurationFormData {
    const result: SetupConfigurationFormData = {
        ...configuration,
        settings: { ...configuration.settings },
    };
    const databaseEntries = Object.entries(blueprint.settings).filter(
        ([key, setting]) =>
            isDatabaseSetting(setting) &&
            (settingKeys === undefined || settingKeys.has(key)),
    );

    for (let pass = 0; pass <= databaseEntries.length; pass += 1) {
        let changed = false;

        for (const [key, rawSetting] of databaseEntries) {
            if (!isDatabaseSetting(rawSetting)) continue;

            const options = resolveDatabaseOptions(rawSetting, result);
            if (options.length === 0) continue;

            const presetValue = preset?.[key];
            const nextValue =
                presetValue !== null &&
                presetValue !== undefined &&
                options.includes(presetValue)
                    ? presetValue
                    : options[0];

            if (result.settings[key] !== nextValue) {
                result.settings[key] = nextValue;
                changed = true;
            }
        }

        if (!changed) break;
    }

    return result;
}

/**
 * Creates a new configuration using the selected surface's game preset.
 * Numeric and boolean settings fall back to their normal defaults when the
 * preset omits a value or supplies null; DBSet values fall back to the first
 * currently available option.
 */
export function createInitialConfiguration(
    blueprint: SetupBlueprint,
    preset?: SetupPresetValues,
): SetupConfigurationFormData {
    const configuration: SetupConfigurationFormData = {
        tires: {},
        settings: {},
    };

    for (const [key, setting] of Object.entries(blueprint.settings)) {
        const presetValue = preset?.[key];

        switch (setting.type) {
            case 'integer':
            case 'float': {
                const parsed = parsePresetNumber(
                    presetValue,
                    setting.range.min,
                    setting.range.max,
                    setting.type === 'integer',
                );
                configuration.settings[key] = parsed ?? setting.range.min;
                break;
            }
            case 'boolean': {
                const parsed = parsePresetBoolean(presetValue, setting.options);
                if (parsed !== undefined) {
                    configuration.settings[key] = parsed;
                } else if (setting.options.length > 0) {
                    configuration.settings[key] = setting.options[0];
                }
                break;
            }
            case 'database_reference_set':
                // Filled after numeric/boolean dependencies have been seeded.
                break;
        }
    }

    const normalized = normalizeDatabaseSettings(blueprint, configuration);
    return applyPresetDatabaseSettings(blueprint, normalized, preset);
}

/**
 * Builds an editable draft for revising an existing setup against a newer
 * blueprint. Existing values are deliberately preserved, including values
 * that are incompatible with the new blueprint. Removed settings are omitted
 * from the editable payload; the revision analysis retains them for display.
 *
 * Only newly introduced settings receive defaults. In particular, existing
 * DBSet values are not normalized here because doing so could silently alter
 * values the user has not reviewed yet.
 */
export function createRevisionConfiguration(
    blueprint: SetupBlueprint,
    current: SetupConfigurationFormData,
): SetupConfigurationFormData {
    const settings: Record<string, SettingValue> = {};
    const newDatabaseSettingKeys = new Set<string>();

    for (const [key, value] of Object.entries(current.settings)) {
        if (Object.prototype.hasOwnProperty.call(blueprint.settings, key)) {
            settings[key] = value;
        }
    }

    for (const [key, setting] of Object.entries(blueprint.settings)) {
        if (Object.prototype.hasOwnProperty.call(current.settings, key)) {
            continue;
        }

        switch (setting.type) {
            case 'integer':
            case 'float':
                settings[key] = setting.range.min;
                break;

            case 'boolean':
                if (setting.options.length > 0) {
                    settings[key] = setting.options[0];
                }
                break;

            case 'database_reference_set':
                newDatabaseSettingKeys.add(key);
                break;
        }
    }

    const configuration: SetupConfigurationFormData = {
        tires: { ...current.tires },
        settings,
    };

    // Resolve only the newly added DBSet settings, using the same dependency
    // traversal as creation. Existing DBSet selections remain untouched.
    return applyPresetDatabaseSettings(
        blueprint,
        configuration,
        undefined,
        newDatabaseSettingKeys,
    );
}

export function updateTireConfiguration(
    blueprint: SetupBlueprint,
    current: SetupConfigurationFormData,
    position: TirePosition,
    tireId: string | undefined,
    preset?: SetupPresetValues,
): SetupConfigurationFormData {
    if (current.tires[position] === tireId) return current;

    const tires = { ...current.tires };
    if (tireId) tires[position] = tireId;
    else delete tires[position];

    const settings = { ...current.settings };
    const affectedSettingKeys = getDependentSettingKeys(blueprint, {
        source: 'tire',
        position,
    });

    for (const key of affectedSettingKeys) {
        delete settings[key];
    }

    const normalized = normalizeDatabaseSettings(blueprint, {
        tires,
        settings,
    });
    const affectedSettings = new Set(affectedSettingKeys);

    return applyPresetDatabaseSettings(
        blueprint,
        normalized,
        preset,
        affectedSettings,
    );
}

export function updateSettingConfiguration(
    blueprint: SetupBlueprint,
    current: SetupConfigurationFormData,
    key: string,
    value: SettingValue,
    mirroredKey?: string,
): SetupConfigurationFormData {
    const changes: Record<string, SettingValue> = { [key]: value };

    // A symmetrical pair is only mirrored when both settings exist in this
    // vehicle's blueprint and represent the same kind of value.
    if (
        mirroredKey &&
        mirroredKey !== key &&
        Object.prototype.hasOwnProperty.call(blueprint.settings, mirroredKey)
    ) {
        const sourceSetting = blueprint.settings[key];
        const targetSetting = blueprint.settings[mirroredKey];
        const sourceIsNumeric =
            sourceSetting?.type === 'integer' ||
            sourceSetting?.type === 'float';
        const targetIsNumeric =
            targetSetting?.type === 'integer' ||
            targetSetting?.type === 'float';
        const sameValueKind =
            (sourceIsNumeric && targetIsNumeric) ||
            sourceSetting?.type === targetSetting?.type;

        let compatibleValue = sameValueKind;

        if (compatibleValue && targetIsNumeric) {
            compatibleValue =
                typeof value === 'number' &&
                Number.isFinite(value) &&
                value >= targetSetting.range.min &&
                value <= targetSetting.range.max &&
                (targetSetting.type !== 'integer' || Number.isInteger(value));
        } else if (compatibleValue && targetSetting?.type === 'boolean') {
            compatibleValue =
                typeof value === 'boolean' &&
                targetSetting.options.includes(value);
        } else if (
            compatibleValue &&
            targetSetting?.type === 'database_reference_set'
        ) {
            compatibleValue = typeof value === 'string';
        }

        if (compatibleValue) {
            changes[mirroredKey] = value;
        }
    }

    const settings = { ...current.settings, ...changes };
    const explicitlyChangedKeys = new Set(Object.keys(changes));
    const dependentKeys = new Set<string>();

    // Both sides of a symmetrical pair can have their own dependent DBSet
    // settings, so invalidate the dependents of every value changed here.
    for (const changedKey of explicitlyChangedKeys) {
        for (const dependentKey of getDependentSettingKeys(blueprint, {
            source: 'setting',
            key: changedKey,
        })) {
            dependentKeys.add(dependentKey);
        }
    }

    for (const dependentKey of dependentKeys) {
        // Preserve an explicitly mirrored value; normalization below will
        // still validate DBSet values against their currently available options.
        if (!explicitlyChangedKeys.has(dependentKey)) {
            delete settings[dependentKey];
        }
    }

    return normalizeDatabaseSettings(blueprint, {
        ...current,
        settings,
    });
}

export function cloneConfiguration(
    configuration: SetupConfigurationFormData,
): SetupConfigurationFormData {
    return {
        tires: { ...configuration.tires },
        settings: { ...configuration.settings },
    };
}
