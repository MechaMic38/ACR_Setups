import * as webSetupRoutes from "@/routes/setups";
import * as webSetupWizardRoutes from "@/routes/setups/create";
import * as apiDefinitionRoutes from "@/routes/api/setup-definitions";
import * as apiLocationRoutes from "@/routes/api/locations";
import * as apiSetupRoutes from "@/routes/api/setups";
import * as apiVehicleRoutes from "@/routes/api/vehicles";
import * as apiVehicleBlueprintRoutes from "@/routes/api/vehicles/blueprint";
import { Head, Link } from "@inertiajs/react";
import { useEffect, useState } from "react";

import UserLayout from "@/layouts/user-layout";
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
    groupHasBlueprintSettings,
} from "@/components/setup/definition-group-renderer";
import DefinitionGroupRenderer from "@/components/setup/definition-group-renderer";
import TireConfiguration from "@/components/setup/tire-configuration";
import SuccessModal from "@/components/modals/success-modal";
import VehicleCard from "@/components/cards/vehicle-card";
import LocationCard from "@/components/cards/location-card";
import ConditionsCard from "@/components/cards/conditions-card";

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

    const submitSetup = () => {
        if (!blueprint || isSaving) return;

        postConfiguration(apiSetupRoutes.store.url(), {
            onSuccess: (response) => {
                setCreatedSetupId(response.data.id);
                setShowSuccessModal(true);
            },
        });
    };

    const isLoadingEditor =
        isProcessingBlueprint || isProcessingDefinition || !blueprint || !definition;

    const formErrorMessages = Object.values(errors ?? {}).filter(Boolean);

    return (
        <UserLayout>
            <Head title="Configure Setup" />

            <div className="border-b border-surfaceContainerHigh bg-surfaceContainer py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                        <div>
                            <Link
                                href={webSetupWizardRoutes.options.url({
                                    query: { location_id, vehicle_id },
                                })}
                                className="mb-4 inline-flex items-center text-primary transition hover:text-primary-600"
                            >
                                <span aria-hidden="true" className="mr-2">←</span>
                                Back to options
                            </Link>
                            <h1 className="text-3xl font-bold text-onSurface">
                                Configure your setup
                            </h1>
                            {vehicle && (
                                <p className="mt-2 text-sm text-onSurface/65">
                                    {vehicle.manufacturer.name} {vehicle.name}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={resetConfiguration}
                                disabled={!blueprint || isSaving}
                                className="inline-flex items-center rounded-xl border border-primary bg-surface px-5 py-3 font-medium text-primary transition hover:bg-surfaceContainer disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Reset all
                            </button>
                            <button
                                type="button"
                                onClick={submitSetup}
                                disabled={!blueprint || isLoadingEditor || isSaving}
                                className="inline-flex items-center rounded-xl bg-primary px-6 py-3 font-medium text-surfaceContainer shadow-sm transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:bg-surfaceContainerHigh disabled:text-onSurface/50 disabled:shadow-none"
                            >
                                {isSaving ? "Saving…" : "Save setup"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <main className="bg-surface py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
                        <aside className="space-y-6 lg:col-span-1">
                            {location && <LocationCard location={location} mode="display" />}
                            {vehicle && <VehicleCard vehicle={vehicle} mode="display" />}
                            <ConditionsCard surfaceCondition={surface_condition} />
                        </aside>

                        <div className="min-w-0 space-y-6 lg:col-span-3">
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
                                <div className="space-y-5 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                                    <div className="h-7 w-1/3 animate-pulse rounded bg-surfaceContainerHigh" />
                                    {[0, 1, 2].map((item) => (
                                        <div key={item} className="space-y-3">
                                            <div className="h-5 w-1/4 animate-pulse rounded bg-surfaceContainerHigh" />
                                            <div className="h-24 animate-pulse rounded-xl bg-surfaceContainerHigh" />
                                        </div>
                                    ))}
                                </div>
                            ) : availableGroups.length === 0 ? (
                                <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6 text-center">
                                    <p className="font-medium text-onSurface">
                                        No configurable settings are available for this vehicle.
                                    </p>
                                </div>
                            ) : (
                                <section className="space-y-5">
                                    <nav
                                        aria-label="Setup sections"
                                        className="flex gap-2 overflow-x-auto border-b border-surfaceContainerHigh pb-2"
                                    >
                                        {availableGroups.map((group) => {
                                            const isActive = activeGroup?.key === group.key;
                                            return (
                                                <button
                                                    key={group.key}
                                                    type="button"
                                                    onClick={() => setActiveGroupKey(group.key)}
                                                    aria-current={isActive ? "page" : undefined}
                                                    className={`shrink-0 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                                                        isActive
                                                            ? "bg-primary text-surfaceContainer"
                                                            : "text-onSurface/70 hover:bg-surfaceContainer hover:text-onSurface"
                                                    }`}
                                                >
                                                    {group.name}
                                                </button>
                                            );
                                        })}
                                    </nav>

                                    {activeGroup && (
                                        <div className="space-y-5">
                                            {activeGroup.description && (
                                                <p className="whitespace-pre-line text-sm leading-6 text-onSurface/70">
                                                    {activeGroup.description}
                                                </p>
                                            )}
                                            <DefinitionGroupRenderer
                                                group={activeGroup}
                                                blueprint={blueprint!}
                                                definition={definition!}
                                                configuration={data.configuration}
                                                onSettingChange={changeSetting}
                                            />
                                        </div>
                                    )}
                                </section>
                            )}
                        </div>
                    </div>
                </div>
            </main>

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
        </UserLayout>
    );
}
