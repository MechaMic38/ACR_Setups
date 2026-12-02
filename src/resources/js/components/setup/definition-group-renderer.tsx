import type {
    DefinitionGroup,
    DefinitionGroupSetting,
    SetupBlueprint,
    SetupDefinition,
    SettingValue,
} from "@/types";
import {
    resolveDatabaseOptions,
    type SetupConfigurationFormData,
} from "@/lib/setup-configuration";
import SettingControl from "./setting-control";

interface DefinitionGroupRendererProps {
    group: DefinitionGroup;
    blueprint: SetupBlueprint;
    definition: SetupDefinition;
    configuration: SetupConfigurationFormData;
    onSettingChange: (path: string, value: SettingValue) => void;
    depth?: number;
}

export function groupHasBlueprintSettings(
    group: DefinitionGroup,
    blueprint: SetupBlueprint,
): boolean {
    return group.children.some((child) => {
        if (child.kind === "setting") {
            return Object.prototype.hasOwnProperty.call(
                blueprint.settings,
                (child as DefinitionGroupSetting).path,
            );
        }
        return groupHasBlueprintSettings(child, blueprint);
    });
}

export default function DefinitionGroupRenderer({
    group,
    blueprint,
    definition,
    configuration,
    onSettingChange,
    depth = 0,
}: DefinitionGroupRendererProps) {
    const visibleChildren = group.children.filter((child) => {
        if (child.kind === "setting") {
            return Boolean(blueprint.settings[child.path]);
        }
        return groupHasBlueprintSettings(child, blueprint);
    });

    if (visibleChildren.length === 0) return null;

    return (
        <section
            className={
                depth === 0
                    ? "space-y-5"
                    : "space-y-4 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer/30 p-4"
            }
        >
            {depth > 0 && (
                <div>
                    <h3 className="font-semibold text-onSurface">{group.name}</h3>
                    {group.description && (
                        <p className="mt-1 whitespace-pre-line text-sm leading-6 text-onSurface/65">
                            {group.description}
                        </p>
                    )}
                </div>
            )}

            <div className="space-y-4">
                {visibleChildren.map((child) => {
                    if (child.kind === "group") {
                        return (
                            <DefinitionGroupRenderer
                                key={child.key}
                                group={child}
                                blueprint={blueprint}
                                definition={definition}
                                configuration={configuration}
                                onSettingChange={onSettingChange}
                                depth={depth + 1}
                            />
                        );
                    }

                    const setting = blueprint.settings[child.path];
                    const metadata = definition.settings[child.path];
                    const options =
                        setting.type === "database_reference_set"
                            ? resolveDatabaseOptions(setting, configuration)
                            : [];
                    const waitingForDependency =
                        setting.type === "database_reference_set" &&
                        Boolean(setting.depends_on?.length) &&
                        options.length === 0;

                    return (
                        <SettingControl
                            key={child.path}
                            path={child.path}
                            definition={metadata}
                            blueprintSetting={setting}
                            value={configuration.settings[child.path]}
                            options={options}
                            disabled={waitingForDependency}
                            onChange={onSettingChange}
                        />
                    );
                })}
            </div>
        </section>
    );
}
