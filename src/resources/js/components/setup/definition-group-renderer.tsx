import type { CSSProperties } from 'react';

import type { SettingValue } from '@/types/setup';
import type { SetupBlueprint } from '@/types/setup-blueprint';
import type {
    DefinitionGroup,
    SetupDefinition,
} from '@/types/setup-definition';
import type { SetupRevisionAnalysis } from '@/types/setup-revision';

import {
    type SetupConfigurationFormData,
    resolveDatabaseOptions,
} from '@/lib/setup-configuration';
import {
    getSubgroupGridStyle,
    getSubgroupPlacement,
} from '@/lib/setup-group-layout';

import FormattedDescription from './formatted-description';
import SettingControl from './setting-control';

interface DefinitionGroupRendererProps {
    group: DefinitionGroup;
    blueprint: SetupBlueprint;
    definition: SetupDefinition;
    configuration: SetupConfigurationFormData;
    activeSettingPath: string | null;
    revisionAnalysis?: SetupRevisionAnalysis;
    readOnly?: boolean;
    onSettingChange: (path: string, value: SettingValue) => void;
    onSettingFocus: (path: string) => void;
}

interface NestedGroupProps extends Omit<DefinitionGroupRendererProps, 'group'> {
    group: DefinitionGroup;
    placement?: CSSProperties;
    depth?: number;
}

export function groupHasBlueprintSettings(
    group: DefinitionGroup,
    blueprint: SetupBlueprint,
): boolean {
    return group.children.some((child) => {
        if (child.kind === 'setting') {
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
        if (child.kind === 'setting') {
            if (
                Object.prototype.hasOwnProperty.call(
                    blueprint.settings,
                    child.path,
                )
            ) {
                return child.path;
            }
            continue;
        }

        const nestedPath = findFirstBlueprintSettingPath(child, blueprint);
        if (nestedPath) return nestedPath;
    }

    return null;
}

/** Returns every definition path in a group, including nested groups. */
export function getDefinitionSettingPaths(group: DefinitionGroup): string[] {
    const paths: string[] = [];

    for (const child of group.children) {
        if (child.kind === 'setting') {
            paths.push(child.path);
        } else {
            paths.push(...getDefinitionSettingPaths(child));
        }
    }

    return paths;
}

const REVISION_REVIEW_STATUSES = new Set([
    'new',
    'incompatible',
    'removed',
    'missing',
]);

/** Counts fields that should be reviewed in a primary tab. */
export function getGroupRevisionIssueCount(
    group: DefinitionGroup,
    revisionAnalysis?: SetupRevisionAnalysis,
): number {
    if (!revisionAnalysis) return 0;

    return getDefinitionSettingPaths(group).filter((path) =>
        REVISION_REVIEW_STATUSES.has(
            revisionAnalysis.settings[path]?.status ?? '',
        ),
    ).length;
}

function formatRevisionValue(value: unknown): string {
    if (typeof value === 'boolean') return value ? 'Enabled' : 'Disabled';
    if (value === null || value === undefined) return 'Not set';
    return String(value);
}

function renderSetting(
    path: string,
    props: Omit<NestedGroupProps, 'group' | 'placement' | 'depth'>,
) {
    const {
        blueprint,
        definition,
        configuration,
        activeSettingPath,
        revisionAnalysis,
        readOnly = false,
        onSettingChange,
        onSettingFocus,
    } = props;
    const setting = blueprint.settings[path];
    const metadata = definition.settings[path];
    if (!setting) return null;

    const options =
        setting.type === 'database_reference_set'
            ? resolveDatabaseOptions(setting, configuration)
            : [];
    const waitingForDependency =
        setting.type === 'database_reference_set' &&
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
            revisionField={revisionAnalysis?.settings[path]}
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
    revisionAnalysis,
    readOnly,
    onSettingChange,
    onSettingFocus,
    placement,
    depth = 1,
}: NestedGroupProps) {
    const visibleChildren = group.children.filter((child) => {
        if (child.kind === 'setting') {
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
        revisionAnalysis,
        readOnly,
        onSettingChange,
        onSettingFocus,
    };

    const isPrimaryLevel = depth === 1;

    const sectionStyle = isPrimaryLevel
        ? 'border-surfaceContainerHigh bg-surfaceContainer'
        : 'border-surfaceContainerHigh/70 bg-surface/50';

    const accentStyle = isPrimaryLevel ? 'bg-primary' : 'bg-tertiary';

    const headingStyle = isPrimaryLevel
        ? 'text-sm font-bold tracking-wider text-primary'
        : 'text-xs font-semibold tracking-wider text-onSurface/65';

    return (
        <section
            className={`min-w-0 self-start rounded-xl border p-4 shadow-sm ${sectionStyle}`}
            style={placement}
        >
            {/* Subgroup Header */}
            <header className="mb-4 flex items-center gap-2.5 border-b border-surfaceContainerHigh pb-3">
                <span
                    aria-hidden="true"
                    className={`h-5 w-1 shrink-0 rounded-full ${accentStyle}`}
                />

                <h3 className={`uppercase ${headingStyle}`}>{group.name}</h3>
            </header>

            {/* Subgroup Settings */}
            <div className="space-y-2.5">
                {visibleChildren.map((child) => {
                    if (child.kind === 'setting') {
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
    revisionAnalysis,
    readOnly,
    onSettingChange,
    onSettingFocus,
}: DefinitionGroupRendererProps) {
    const visibleChildren = group.children.filter((child) => {
        if (child.kind === 'setting') {
            return Object.prototype.hasOwnProperty.call(
                blueprint.settings,
                child.path,
            );
        }

        return groupHasBlueprintSettings(child, blueprint);
    });

    const removedSettings = revisionAnalysis
        ? getDefinitionSettingPaths(group).filter(
              (path) => revisionAnalysis.settings[path]?.status === 'removed',
          )
        : [];

    if (visibleChildren.length === 0 && removedSettings.length === 0)
        return null;

    const sharedProps = {
        blueprint,
        definition,
        configuration,
        activeSettingPath,
        revisionAnalysis,
        readOnly,
        onSettingChange,
        onSettingFocus,
    };

    return (
        <div className="space-y-4">
            <div
                className="setup-subgroup-grid grid items-start gap-4"
                style={getSubgroupGridStyle(group.key)}
            >
                {visibleChildren.map((child) => {
                    if (child.kind === 'setting') {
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
                            placement={getSubgroupPlacement(
                                group.key,
                                child.key,
                            )}
                        />
                    );
                })}
            </div>

            {removedSettings.length > 0 && (
                <section className="rounded-2xl border border-warning/25 bg-warning/5 p-4">
                    <div className="mb-3">
                        <h3 className="text-sm font-bold text-onSurface">
                            Settings removed in the current version
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-onSurface/60">
                            These values are no longer supported and will not be
                            included in the revised setup.
                        </p>
                    </div>
                    <div className="space-y-2">
                        {removedSettings.map((path) => {
                            const field = revisionAnalysis!.settings[path];
                            const metadata = definition.settings[path];
                            const title =
                                metadata?.name ||
                                path.split('.').at(-1) ||
                                path;

                            return (
                                <div
                                    key={path}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/15 bg-surface px-3 py-2.5"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-onSurface">
                                            {title}
                                        </p>
                                        <p className="mt-0.5 truncate text-xs text-onSurface/50">
                                            {path}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <span className="text-xs font-medium text-onSurface/65">
                                            {formatRevisionValue(field.value)}
                                        </span>
                                        <span className="rounded-full bg-warning/10 px-2 py-1 text-[10px] font-semibold text-warning">
                                            Removed
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}
        </div>
    );
}
