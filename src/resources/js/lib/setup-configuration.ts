import { BLUEPRINT_WILDCARD } from "@/types";
import type {
    BlueprintDBSetSetting,
    BlueprintDependency,
    SetupBlueprint,
    SettingValue,
    TirePosition,
} from "@/types";

/** The configuration payload edited by the setup creation page. */
export interface SetupConfigurationFormData {
    tires: Partial<Record<TirePosition, string>>;
    settings: Record<string, SettingValue>;
}

function isDatabaseSetting(
    setting: SetupBlueprint["settings"][string],
): setting is BlueprintDBSetSetting {
    return setting.type === "database_reference_set";
}

function dependencyValue(
    dependency: BlueprintDependency,
    configuration: SetupConfigurationFormData,
): string | undefined {
    const value =
        dependency.source === "tire"
            ? configuration.tires[dependency.position]
            : configuration.settings[dependency.key];

    return value === undefined || value === null || value === ""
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

    let node: BlueprintDBSetSetting["options"] = setting.options;

    for (const dependency of setting.depends_on) {
        if (Array.isArray(node)) return [];

        const value = dependencyValue(dependency, configuration);
        // A dependency must be selected before this control can be edited.
        if (value === undefined) return [];

        const next =
            node[value] ?? node[BLUEPRINT_WILDCARD];

        if (next === undefined) return [];
        node = next;
    }

    return Array.isArray(node) ? node : [];
}

type ChangedDependency =
    | { source: "tire"; position: TirePosition }
    | { source: "setting"; key: string };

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
                if (changed.source === "tire") {
                    return (
                        dependency.source === "tire" &&
                        dependency.position === changed.position
                    ) || (
                        dependency.source === "setting" &&
                        result.has(dependency.key)
                    );
                }

                return (
                    dependency.source === "setting" &&
                    (dependency.key === changed.key || result.has(dependency.key))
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
 * There are no explicit defaults in the supplied blueprint format:
 * - numeric settings start at range.min;
 * - booleans start at the first declared option;
 * - DBSet settings start at the first currently available option.
 * Dependent DBSet settings stay absent until their dependencies are chosen.
 */
export function createInitialConfiguration(
    blueprint: SetupBlueprint,
): SetupConfigurationFormData {
    const configuration: SetupConfigurationFormData = {
        tires: {},
        settings: {},
    };

    for (const [key, setting] of Object.entries(blueprint.settings)) {
        switch (setting.type) {
            case "integer":
            case "float":
                configuration.settings[key] = setting.range.min;
                break;
            case "boolean":
                if (setting.options.length > 0) {
                    configuration.settings[key] = setting.options[0];
                }
                break;
            case "database_reference_set":
                // Filled by normalizeDatabaseSettings once dependencies exist.
                break;
        }
    }

    return normalizeDatabaseSettings(blueprint, configuration);
}

export function updateTireConfiguration(
    blueprint: SetupBlueprint,
    current: SetupConfigurationFormData,
    position: TirePosition,
    tireId: string | undefined,
): SetupConfigurationFormData {
    if (current.tires[position] === tireId) return current;

    const tires = { ...current.tires };
    if (tireId) tires[position] = tireId;
    else delete tires[position];

    const settings = { ...current.settings };
    for (const key of getDependentSettingKeys(blueprint, {
        source: "tire",
        position,
    })) {
        delete settings[key];
    }

    return normalizeDatabaseSettings(blueprint, { tires, settings });
}

export function updateSettingConfiguration(
    blueprint: SetupBlueprint,
    current: SetupConfigurationFormData,
    key: string,
    value: SettingValue,
): SetupConfigurationFormData {
    const settings = { ...current.settings, [key]: value };

    for (const dependentKey of getDependentSettingKeys(blueprint, {
        source: "setting",
        key,
    })) {
        delete settings[dependentKey];
    }

    return normalizeDatabaseSettings(blueprint, {
        ...current,
        settings,
    });
}
