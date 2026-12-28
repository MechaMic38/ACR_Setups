import { useEffect, useMemo, useState } from 'react';

import { BsSymmetryVertical } from 'react-icons/bs';

import type {
    DefinitionGroup,
    Location,
    SettingValue,
    SetupBlueprint,
    SetupDefinition,
    Tire,
    TirePosition,
} from '@/types';
import type { SetupRevisionAnalysis } from '@/types/setup-revision';

import {
    SETUP_DEFINITION_GROUPS,
    SETUP_DEFINITION_GROUP_ORDER,
} from '@/constants';

import type { SetupConfigurationFormData } from '@/lib/setup-configuration';

import {
    findFirstBlueprintSettingPath,
    getGroupRevisionIssueCount,
    groupHasBlueprintSettings,
} from '@/components/setup/definition-group-renderer';
import DefinitionGroupRenderer from '@/components/setup/definition-group-renderer';
import FormattedDescription from '@/components/setup/formatted-description';
import SettingInspector from '@/components/setup/setting-inspector';
import TireConfiguration from '@/components/setup/tire-configuration';

export interface SetupEditorMetadata {
    author?: string;
    createdAt?: string;
    gameVersion?: string;
}

interface SetupEditorProps {
    mode: 'create' | 'view' | 'edit' | 'revision';
    readOnly: boolean;
    location: Location | null;
    tires: Tire[];
    blueprint: SetupBlueprint | null;
    definition: SetupDefinition | null;
    configuration: SetupConfigurationFormData;
    revisionAnalysis?: SetupRevisionAnalysis;
    isLoading?: boolean;
    errors?: Record<string, string>;
    actionError?: string | null;
    onTireChange?: (position: TirePosition, tireId: string | undefined) => void;
    onSettingChange?: (
        path: string,
        value: SettingValue,
        mirroredPath?: string,
    ) => void;
}

function LoadingWorkspace() {
    return (
        <div className="grid grid-cols-1 gap-5 min-[1600px]:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)] min-[1600px]:items-start">
            {/* Setup Editor Skeleton */}
            <div className="order-2 space-y-5 rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45 p-5 min-[1600px]:order-1">
                <div className="h-8 w-1/3 animate-pulse rounded bg-surfaceContainerHigh" />

                {[0, 1, 2].map((item) => (
                    <div
                        key={item}
                        className="h-40 animate-pulse rounded-xl bg-surfaceContainerHigh"
                    />
                ))}
            </div>

            {/* Supporting Panels Skeleton */}
            <div className="order-1 grid min-w-0 grid-cols-1 gap-5 min-[1300px]:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)] min-[1600px]:order-2 min-[1600px]:grid-cols-1">
                {/* Tires */}
                <div className="h-[32rem] animate-pulse rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45" />

                {/* Settings Inspector */}
                <div className="hidden h-80 animate-pulse rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45 min-[768px]:block" />
            </div>
        </div>
    );
}

export default function SetupEditor({
    mode,
    readOnly,
    location,
    tires,
    blueprint,
    definition,
    configuration,
    revisionAnalysis,
    isLoading = false,
    errors = {},
    actionError,
    onTireChange,
    onSettingChange,
}: SetupEditorProps) {
    const [activeGroupKey, setActiveGroupKey] = useState<string | null>(null);
    const [activeSettingPath, setActiveSettingPath] = useState<string | null>(
        null,
    );
    const [symmetryEnabled, setSymmetryEnabled] = useState(true);

    const availableGroups: DefinitionGroup[] = useMemo(() => {
        if (!definition || !blueprint) return [];

        return definition.groups
            .filter(
                (group) =>
                    groupHasBlueprintSettings(group, blueprint) ||
                    (mode === 'revision' &&
                        getGroupRevisionIssueCount(group, revisionAnalysis) >
                            0),
            )
            .sort((a, b) => {
                const indexA = SETUP_DEFINITION_GROUP_ORDER.indexOf(a.key);
                const indexB = SETUP_DEFINITION_GROUP_ORDER.indexOf(b.key);

                // Unknown groups placed at the end
                return (
                    (indexA === -1 ? Infinity : indexA) -
                    (indexB === -1 ? Infinity : indexB)
                );
            });
    }, [definition, blueprint, mode, revisionAnalysis]);

    // Only expose pairs for which both settings are available in this
    // vehicle's blueprint. Some vehicles do not support every definition path.
    const availableSymmetricalSettings = useMemo(() => {
        if (!definition || !blueprint) return [];

        return (definition.symmetricalSettings ?? []).filter(
            ({ a, b }) =>
                a !== b &&
                Object.prototype.hasOwnProperty.call(blueprint.settings, a) &&
                Object.prototype.hasOwnProperty.call(blueprint.settings, b) &&
                Object.prototype.hasOwnProperty.call(definition.settings, a) &&
                Object.prototype.hasOwnProperty.call(definition.settings, b),
        );
    }, [definition, blueprint]);

    const symmetryPartners = useMemo(() => {
        const partners = new Map<string, string>();

        for (const { a, b } of availableSymmetricalSettings) {
            partners.set(a, b);
            partners.set(b, a);
        }

        return partners;
    }, [availableSymmetricalSettings]);

    const handleSettingChange = (path: string, value: SettingValue) => {
        if (readOnly) return;

        const mirroredPath = symmetryEnabled
            ? symmetryPartners.get(path)
            : undefined;

        onSettingChange?.(path, value, mirroredPath);
    };

    const activeGroup =
        availableGroups.find((group) => group.key === activeGroupKey) ??
        availableGroups[0] ??
        null;

    const firstSettingPath =
        activeGroup && blueprint
            ? findFirstBlueprintSettingPath(activeGroup, blueprint)
            : null;

    useEffect(() => {
        setActiveSettingPath(firstSettingPath);
    }, [activeGroup?.key, firstSettingPath]);

    const activeSetting = activeSettingPath
        ? definition?.settings[activeSettingPath]
        : undefined;
    const activeSettingValue = activeSettingPath
        ? configuration.settings[activeSettingPath]
        : undefined;

    const isLoadingEditor = isLoading || !blueprint || !definition;

    const formErrorMessages = Object.values(errors).filter(
        (message) =>
            message !== undefined && message !== null && message !== '',
    );

    const revisionSummary = useMemo(() => {
        if (!revisionAnalysis) return null;

        const counts = {
            new: 0,
            incompatible: 0,
            removed: 0,
            missing: 0,
            tireIssues: 0,
        };

        for (const field of Object.values(revisionAnalysis.settings)) {
            if (field.status === 'new') counts.new += 1;
            else if (field.status === 'incompatible') counts.incompatible += 1;
            else if (field.status === 'removed') counts.removed += 1;
            else if (field.status === 'missing') counts.missing += 1;
        }

        for (const field of Object.values(revisionAnalysis.tires)) {
            if (field && field.status !== 'compatible') counts.tireIssues += 1;
        }

        return counts;
    }, [revisionAnalysis]);

    return (
        <main className="space-y-5 px-7 py-5">
            {mode === 'revision' && revisionSummary && (
                <section className="rounded-xl border border-warning/25 bg-warning/5 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-bold text-onSurface">
                                Review this setup before applying the revision
                            </h2>
                            <p className="mt-0.5 text-xs text-onSurface/60">
                                Open the marked sections, check the highlighted
                                fields, and choose replacements where required.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                            {revisionSummary.new > 0 && (
                                <span className="rounded-full bg-new/10 px-2.5 py-1 text-new">
                                    {revisionSummary.new} new
                                </span>
                            )}
                            {revisionSummary.incompatible > 0 && (
                                <span className="rounded-full bg-tertiary/10 px-2.5 py-1 text-tertiary">
                                    {revisionSummary.incompatible} incompatible
                                </span>
                            )}
                            {revisionSummary.removed > 0 && (
                                <span className="rounded-full bg-error/10 px-2.5 py-1 text-error">
                                    {revisionSummary.removed} removed
                                </span>
                            )}
                            {revisionSummary.missing > 0 && (
                                <span className="rounded-full bg-error/10 px-2.5 py-1 text-error">
                                    {revisionSummary.missing} missing
                                </span>
                            )}
                            {revisionSummary.tireIssues > 0 && (
                                <span className="rounded-full bg-tertiary/10 px-2.5 py-1 text-tertiary">
                                    {revisionSummary.tireIssues} tire issues
                                </span>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {actionError && (
                <div
                    role="alert"
                    className="rounded-xl border border-errorContainer/30 bg-errorContainer/5 p-4 text-sm text-onErrorContainer"
                >
                    {actionError}
                </div>
            )}

            {!readOnly && formErrorMessages.length > 0 && (
                <div
                    role="alert"
                    className="rounded-xl border border-errorContainer/30 bg-errorContainer/5 p-4 text-sm text-onErrorContainer"
                >
                    <p>
                        Errors found in the configuration, please fix them
                        before proceeding.
                    </p>
                </div>
            )}

            {isLoadingEditor ? (
                <LoadingWorkspace />
            ) : availableGroups.length === 0 ? (
                <div className="rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45 p-8 text-center">
                    <p className="font-medium text-onSurface">
                        No configurable settings are available for this vehicle.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 min-[1600px]:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)] min-[1600px]:items-start">
                    <section className="order-2 min-w-0 space-y-4 min-[1600px]:order-1">
                        <div className="flex items-center gap-3">
                            <nav
                                aria-label="Setup sections"
                                className="flex min-w-0 flex-1 gap-1 overflow-x-auto rounded-xl border border-surfaceContainerHigh bg-surfaceContainer/55 p-1.5"
                            >
                                {availableGroups.map((group) => {
                                    const isActive =
                                        activeGroup?.key === group.key;
                                    return (
                                        <button
                                            key={group.key}
                                            type="button"
                                            onClick={() =>
                                                setActiveGroupKey(group.key)
                                            }
                                            aria-current={
                                                isActive ? 'page' : undefined
                                            }
                                            aria-label={`${SETUP_DEFINITION_GROUPS[group.key]?.text || group.name}${getGroupRevisionIssueCount(group, revisionAnalysis) > 0 ? `, ${getGroupRevisionIssueCount(group, revisionAnalysis)} settings to review` : ''}`}
                                            className={`flex shrink-0 cursor-pointer items-center rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                                                isActive
                                                    ? 'bg-primary text-surfaceContainer shadow-sm'
                                                    : 'text-onSurface/65 hover:bg-surface hover:text-onSurface'
                                            }`}
                                        >
                                            <span className="mr-2">
                                                {
                                                    SETUP_DEFINITION_GROUPS[
                                                        group.key
                                                    ]?.icon
                                                }
                                            </span>
                                            {SETUP_DEFINITION_GROUPS[group.key]
                                                ?.text || group.name}
                                            {mode === 'revision' &&
                                                getGroupRevisionIssueCount(
                                                    group,
                                                    revisionAnalysis,
                                                ) > 0 && (
                                                    <span
                                                        aria-hidden="true"
                                                        title="Contains settings to review"
                                                        className="ml-2 h-2 w-2 shrink-0 rounded-full bg-warning ring-2 ring-current/10"
                                                    />
                                                )}
                                        </button>
                                    );
                                })}
                            </nav>

                            {!readOnly &&
                                availableSymmetricalSettings.length > 0 && (
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={symmetryEnabled}
                                        aria-label="Keep symmetrical settings synchronized"
                                        title={
                                            symmetryEnabled
                                                ? 'Symmetry enabled'
                                                : 'Symmetry disabled'
                                        }
                                        onClick={() =>
                                            setSymmetryEnabled(
                                                (enabled) => !enabled,
                                            )
                                        }
                                        className={`inline-flex shrink-0 cursor-pointer items-center justify-center self-stretch rounded-xl border px-3 transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surfaceContainer focus-visible:outline-none ${
                                            symmetryEnabled
                                                ? 'border-primary/50 bg-primary/15 text-primary hover:bg-primary/20'
                                                : 'border-surfaceContainerHigh bg-surfaceContainer/55 text-outline hover:border-primary/40 hover:text-primary'
                                        }`}
                                    >
                                        <BsSymmetryVertical
                                            size={18}
                                            aria-hidden="true"
                                        />
                                    </button>
                                )}
                        </div>

                        {activeGroup && (
                            <div className="space-y-4">
                                {activeGroup.description && (
                                    <div className="rounded-xl border border-surfaceContainerHigh/80 bg-surfaceContainer/30 px-4 py-3">
                                        <FormattedDescription
                                            text={activeGroup.description}
                                            className="text-xs leading-5 text-onSurface/65"
                                        />
                                    </div>
                                )}

                                <DefinitionGroupRenderer
                                    group={activeGroup}
                                    blueprint={blueprint!}
                                    definition={definition!}
                                    configuration={configuration}
                                    activeSettingPath={activeSettingPath}
                                    revisionAnalysis={revisionAnalysis}
                                    readOnly={readOnly}
                                    onSettingChange={handleSettingChange}
                                    onSettingFocus={setActiveSettingPath}
                                />
                            </div>
                        )}
                    </section>

                    <div className="order-1 grid min-w-0 grid-cols-1 gap-5 min-[1300px]:grid-cols-[minmax(0,1fr)_minmax(320px,1fr)] min-[1600px]:order-2 min-[1600px]:grid-cols-1">
                        <TireConfiguration
                            tires={location?.tires ?? tires}
                            configuration={configuration}
                            errors={errors}
                            disabled={readOnly}
                            revisionAnalysis={revisionAnalysis?.tires}
                            onChange={(position, tireId) => {
                                if (!readOnly) onTireChange?.(position, tireId);
                            }}
                        />

                        <div className="hidden min-w-0 md:block">
                            <SettingInspector
                                path={activeSettingPath}
                                definition={activeSetting}
                                value={activeSettingValue}
                            />
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
