import type { CSSProperties } from "react";
import type {
    DefinitionGroup,
    SetupBlueprint,
    SetupDefinition,
    SettingValue,
} from "@/types";
import {
    resolveDatabaseOptions,
    type SetupConfigurationFormData,
} from "@/lib/setup-configuration";
import {
    getSubgroupGridStyle,
    getSubgroupPlacement,
} from "@/lib/setup-group-layout";
import SettingControl from "./setting-control";
import FormattedDescription from "./formatted-description";

interface DefinitionGroupRendererProps {
    group: DefinitionGroup;
    blueprint: SetupBlueprint;
    definition: SetupDefinition;
    configuration: SetupConfigurationFormData;
    activeSettingPath: string | null;
    readOnly?: boolean;
    onSettingChange: (path: string, value: SettingValue) => void;
    onSettingFocus: (path: string) => void;
}

interface NestedGroupProps extends Omit<DefinitionGroupRendererProps, "group"> {
    group: DefinitionGroup;
    placement?: CSSProperties;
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
                child.path,
            );
        }

        return groupHasBlueprintSettings(child, blueprint);
    });
}

export function findFirstBlueprintSettingPath(
    group: DefinitionGroup,
    blueprint: SetupBlueprint,
): string | null {
    for (const child of group.children) {
        if (child.kind === "setting") {
            if (Object.prototype.hasOwnProperty.call(blueprint.settings, child.path)) {
                return child.path;
            }
            continue;
        }

        const nestedPath = findFirstBlueprintSettingPath(child, blueprint);
        if (nestedPath) return nestedPath;
    }

    return null;
}

function renderSetting(
    path: string,
    props: Omit<NestedGroupProps, "group" | "placement" | "depth">,
) {
    const {
        blueprint,
        definition,
        configuration,
        activeSettingPath,
        readOnly = false,
        onSettingChange,
        onSettingFocus,
    } = props;
    const setting = blueprint.settings[path];
    const metadata = definition.settings[path];
    if (!setting) return null;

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
            key={path}
            path={path}
            definition={metadata}
            blueprintSetting={setting}
            value={configuration.settings[path]}
            options={options}
            disabled={waitingForDependency}
            readOnly={readOnly}
            isActive={activeSettingPath === path}
            onChange={onSettingChange}
            onFocusSetting={onSettingFocus}
        />
    );
}

function NestedDefinitionGroup({
    group,
    blueprint,
    definition,
    configuration,
    activeSettingPath,
    readOnly,
    onSettingChange,
    onSettingFocus,
    placement,
    depth = 1,
}: NestedGroupProps) {
    const visibleChildren = group.children.filter((child) => {
        if (child.kind === "setting") {
            return Object.prototype.hasOwnProperty.call(
                blueprint.settings,
                child.path,
            );
        }

        return groupHasBlueprintSettings(child, blueprint);
    });

    if (visibleChildren.length === 0) return null;

    const settingProps = {
        blueprint,
        definition,
        configuration,
        activeSettingPath,
        readOnly,
        onSettingChange,
        onSettingFocus,
    };

    return (
        <section
            className="min-w-0 self-start rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45 p-4 shadow-sm"
            style={placement}
        >
            <header className="mb-3 border-b border-surfaceContainerHigh pb-3">
                <h3 className="text-sm font-bold tracking-wide text-onSurface">
                    {group.name}
                </h3>
                {group.description && (
                    <FormattedDescription
                        text={group.description}
                        className="mt-1 text-xs leading-5 text-onSurface/60"
                    />
                )}
            </header>

            <div className="space-y-2.5">
                {visibleChildren.map((child) => {
                    if (child.kind === "setting") {
                        return renderSetting(child.path, settingProps);
                    }

                    return (
                        <NestedDefinitionGroup
                            key={child.key}
                            group={child}
                            {...settingProps}
                            depth={depth + 1}
                        />
                    );
                })}
            </div>
        </section>
    );
}

export default function DefinitionGroupRenderer({
    group,
    blueprint,
    definition,
    configuration,
    activeSettingPath,
    readOnly,
    onSettingChange,
    onSettingFocus,
}: DefinitionGroupRendererProps) {
    const visibleChildren = group.children.filter((child) => {
        if (child.kind === "setting") {
            return Object.prototype.hasOwnProperty.call(
                blueprint.settings,
                child.path,
            );
        }

        return groupHasBlueprintSettings(child, blueprint);
    });

    if (visibleChildren.length === 0) return null;

    const sharedProps = {
        blueprint,
        definition,
        configuration,
        activeSettingPath,
        readOnly,
        onSettingChange,
        onSettingFocus,
    };

    return (
        <div
            className="grid items-start gap-4"
            style={getSubgroupGridStyle(group.key)}
        >
            {visibleChildren.map((child) => {
                if (child.kind === "setting") {
                    return (
                        <div key={child.path} className="min-w-0">
                            {renderSetting(child.path, sharedProps)}
                        </div>
                    );
                }

                return (
                    <NestedDefinitionGroup
                        key={child.key}
                        group={child}
                        {...sharedProps}
                        placement={getSubgroupPlacement(group.key, child.key)}
                    />
                );
            })}
        </div>
    );
}
