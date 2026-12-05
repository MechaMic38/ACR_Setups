import * as webSetupRoutes from "@/routes/setups";
import * as webSetupWizardRoutes from "@/routes/setups/create";
import * as apiDefinitionRoutes from "@/routes/api/setup-definitions";
import * as apiLocationRoutes from "@/routes/api/locations";
import * as apiSetupRoutes from "@/routes/api/setups";
import * as apiVehicleRoutes from "@/routes/api/vehicles";
import * as apiVehicleBlueprintRoutes from "@/routes/api/vehicles/blueprint";
import { Head, Link } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { FiChevronLeft, FiRefreshCw, FiSave } from "react-icons/fi";

import SetupEditorLayout from "@/layouts/setup-editor-layout";
import useAxiosForm from "@/hooks/use-axios-form";
import type {
    DefinitionGroup,
    Location,
    SetupBlueprint,
    SetupDefinition,
    SettingValue,
    Tire,
    TirePosition,
    Vehicle,
} from "@/types";
import {
    createInitialConfiguration,
    updateSettingConfiguration,
    updateTireConfiguration,
    type SetupConfigurationFormData,
} from "@/lib/setup-configuration";
import {
    findFirstBlueprintSettingPath,
    groupHasBlueprintSettings,
} from "@/components/setup/definition-group-renderer";
import DefinitionGroupRenderer from "@/components/setup/definition-group-renderer";
import FormattedDescription from "@/components/setup/formatted-description";
import SettingInspector from "@/components/setup/setting-inspector";
import TireConfiguration from "@/components/setup/tire-configuration";
import SuccessModal from "@/components/modals/success-modal";
import { SETUP_DEFINITION_GROUPS } from "@/constants";

interface SetupCreationProps {
    location_id: string;
    vehicle_id: string;
    surface_condition: string;
}

interface SetupConfigResponse {
    id: string;
}

interface SetupConfigFormData {
    location_id: string;
    vehicle_id: string;
    surface_condition: string;
    configuration: SetupConfigurationFormData;
}

export default function SetupCreation({
    location_id,
    vehicle_id,
    surface_condition,
}: SetupCreationProps) {
    const { get: getBlueprint, isProcessing: isProcessingBlueprint } =
        useAxiosForm<SetupBlueprint>([]);
    const { get: getDefinition, isProcessing: isProcessingDefinition } =
        useAxiosForm<SetupDefinition>([]);
    const { get: getVehicle } = useAxiosForm<Vehicle>([]);
    const { get: getLocation } = useAxiosForm<Location>([]);

    const {
        data,
        setData,
        post: postConfiguration,
        isProcessing: isSaving,
        errors,
    } = useAxiosForm<SetupConfigResponse, SetupConfigFormData>({
        location_id,
        vehicle_id,
        surface_condition,
        configuration: {
            tires: {},
            settings: {},
        },
    });

    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [location, setLocation] = useState<Location | null>(null);
    const [tires, setTires] = useState<Tire[]>([]);
    const [blueprint, setBlueprint] = useState<SetupBlueprint | null>(null);
    const [definition, setDefinition] = useState<SetupDefinition | null>(null);

    const [activeGroupKey, setActiveGroupKey] = useState<string | null>(null);
    const [activeSettingPath, setActiveSettingPath] = useState<string | null>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [createdSetupId, setCreatedSetupId] = useState<string | null>(null);

    // Load the metadata needed to construct the editor.
    useEffect(() => {
        getDefinition(apiDefinitionRoutes.current.url(), {
            onSuccess: (response) => setDefinition(response.data),
        });

        getBlueprint(apiVehicleBlueprintRoutes.show.url(vehicle_id), {
            onSuccess: (response) => setBlueprint(response.data),
        });

        getVehicle(apiVehicleRoutes.show.url(vehicle_id), {
            onSuccess: (response) => setVehicle(response.data),
        });

        getLocation(
            apiLocationRoutes.show.url(location_id, {
                query: { with_tires: true },
            }),
            {
                onSuccess: (response) => {
                    setLocation(response.data);
                    setTires(response.data.tires ?? []);
                },
            },
        );
        // The request helpers are supplied by useAxiosForm; the IDs are the
        // request inputs that should trigger a reload when the page context changes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [vehicle_id, location_id]);

    // Initialize defaults once the selected vehicle's blueprint is available.
    useEffect(() => {
        if (!blueprint) return;

        setData((previous) => ({
            ...previous,
            configuration: createInitialConfiguration(blueprint),
        }));
    }, [blueprint, setData]);

    const availableGroups: DefinitionGroup[] =
        definition && blueprint
            ? definition.groups.filter((group) =>
                  groupHasBlueprintSettings(group, blueprint),
              )
            : [];

    const activeGroup =
        availableGroups.find((group) => group.key === activeGroupKey) ??
        availableGroups[0] ??
        null;

    const firstSettingPath =
        activeGroup && blueprint
            ? findFirstBlueprintSettingPath(activeGroup, blueprint)
            : null;

    // When the selected tab changes, prime the inspector with its first
    // available setting. Hover/focus subsequently follows the user's position.
    useEffect(() => {
        setActiveSettingPath(firstSettingPath);
    }, [activeGroup?.key, firstSettingPath]);

    const changeTire = (position: TirePosition, tireId: string | undefined) => {
        if (!blueprint) return;

        setData((previous) => ({
            ...previous,
            configuration: updateTireConfiguration(
                blueprint,
                previous.configuration,
                position,
                tireId,
            ),
        }));
    };

    const changeSetting = (path: string, value: SettingValue) => {
        if (!blueprint) return;

        setData((previous) => ({
            ...previous,
            configuration: updateSettingConfiguration(
                blueprint,
                previous.configuration,
                path,
                value,
            ),
        }));
    };

    const resetConfiguration = () => {
        if (!blueprint) return;

        setData((previous) => ({
            ...previous,
            configuration: createInitialConfiguration(blueprint),
        }));
    };

    const isLoadingEditor =
        isProcessingBlueprint || isProcessingDefinition || !blueprint || !definition;

    const submitSetup = () => {
        if (!blueprint || isSaving || isLoadingEditor) return;

        postConfiguration(apiSetupRoutes.store.url(), {
            onSuccess: (response) => {
                setCreatedSetupId(response.data.id);
                setShowSuccessModal(true);
            },
        });
    };

    const formErrorMessages = Object.values(errors ?? {}).filter(Boolean);
    const activeSetting = activeSettingPath
        ? definition?.settings[activeSettingPath]
        : undefined;
    const activeSettingValue = activeSettingPath
        ? data.configuration.settings[activeSettingPath]
        : undefined;

    return (
        <SetupEditorLayout>
            <Head title="Configure Setup" />

            <div className="min-h-[calc(100dvh-4rem)] bg-surface">
                <header className="border-b border-surfaceContainerHigh bg-surfaceContainer px-7 py-4">
                    <div className="flex items-center justify-between gap-6">
                        <div className="min-w-0">
                            <Link
                                href={webSetupWizardRoutes.options.url({
                                    query: { location_id, vehicle_id },
                                })}
                                className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-primary transition hover:text-primary-600"
                            >
                                <FiChevronLeft className="h-3.5 w-3.5" />
                                Back to options
                            </Link>
                            <div className="flex items-baseline gap-3">
                                <h1 className="text-xl font-bold text-onSurface">
                                    Configure setup
                                </h1>
                                {vehicle && (
                                    <span className="truncate text-sm text-onSurface/65">
                                        {vehicle.manufacturer.name} {vehicle.name}
                                    </span>
                                )}
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-xs text-onSurface/55">
                                {location && <span>{location.name}</span>}
                                {location && <span aria-hidden="true">·</span>}
                                <span className="capitalize">{surface_condition}</span>
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                onClick={resetConfiguration}
                                disabled={!blueprint || isSaving}
                                className="inline-flex items-center gap-2 rounded-xl border border-surfaceContainerHigh bg-surface px-4 py-2.5 text-sm font-medium text-onSurface/75 transition hover:border-primary/40 hover:bg-surfaceContainer disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <FiRefreshCw className="h-4 w-4" />
                                Reset all
                            </button>
                            <button
                                type="button"
                                onClick={submitSetup}
                                disabled={!blueprint || isLoadingEditor || isSaving}
                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-surfaceContainer shadow-sm transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:bg-surfaceContainerHigh disabled:text-onSurface/50 disabled:shadow-none"
                            >
                                <FiSave className="h-4 w-4" />
                                {isSaving ? "Saving…" : "Save setup"}
                            </button>
                        </div>
                    </div>
                </header>

                <main className="space-y-5 px-7 py-5">
                    <TireConfiguration
                        tires={location?.tires ?? tires}
                        configuration={data.configuration}
                        onChange={changeTire}
                    />

                    {formErrorMessages.length > 0 && (
                        <div
                            role="alert"
                            className="rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-700"
                        >
                            {formErrorMessages.map((message, index) => (
                                <p key={index}>{String(message)}</p>
                            ))}
                        </div>
                    )}

                    {isLoadingEditor ? (
                        <div className="grid grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)] gap-5">
                            <div className="space-y-5 rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45 p-5">
                                <div className="h-8 w-1/3 animate-pulse rounded bg-surfaceContainerHigh" />
                                {[0, 1, 2].map((item) => (
                                    <div key={item} className="h-40 animate-pulse rounded-xl bg-surfaceContainerHigh" />
                                ))}
                            </div>
                            <div className="h-[32rem] animate-pulse rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45" />
                        </div>
                    ) : availableGroups.length === 0 ? (
                        <div className="rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45 p-8 text-center">
                            <p className="font-medium text-onSurface">
                                No configurable settings are available for this vehicle.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)] items-start gap-5">
                            <section className="min-w-0 space-y-4">
                                <nav
                                    aria-label="Setup sections"
                                    className="flex gap-1 overflow-x-auto rounded-xl border border-surfaceContainerHigh bg-surfaceContainer/55 p-1.5"
                                >
                                    {availableGroups.map((group) => {
                                        const isActive = activeGroup?.key === group.key;
                                        return (
                                            <button
                                                key={group.key}
                                                type="button"
                                                onClick={() => setActiveGroupKey(group.key)}
                                                aria-current={isActive ? "page" : undefined}
                                                className={`shrink-0 rounded-lg px-3.5 py-2 text-sm font-semibold flex items-center transition-colors ${
                                                    isActive
                                                        ? "bg-primary text-surfaceContainer shadow-sm"
                                                        : "text-onSurface/65 hover:bg-surface hover:text-onSurface"
                                                }`}
                                            >
                                                {SETUP_DEFINITION_GROUPS[group.key]?.icon && (
                                                    <span className="mr-2">{SETUP_DEFINITION_GROUPS[group.key].icon}</span>
                                                )}
                                                <span>{group.name}</span>
                                            </button>
                                        );
                                    })}
                                </nav>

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
                                            configuration={data.configuration}
                                            activeSettingPath={activeSettingPath}
                                            onSettingChange={changeSetting}
                                            onSettingFocus={setActiveSettingPath}
                                        />
                                    </div>
                                )}
                            </section>

                            <SettingInspector
                                path={activeSettingPath}
                                definition={activeSetting}
                                value={activeSettingValue}
                            />
                        </div>
                    )}
                </main>
            </div>

            <SuccessModal
                isOpen={showSuccessModal}
                title="Setup created successfully!"
                message="Your setup has been saved and is now available."
                redirectUrl={
                    createdSetupId
                        ? webSetupRoutes.show.url(createdSetupId)
                        : undefined
                }
                redirectMessage="View setup now"
                onRedirect={() => setShowSuccessModal(false)}
                duration={3000}
            />
        </SetupEditorLayout>
    );
}
