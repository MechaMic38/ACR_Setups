import { useEffect, useMemo, useRef, useState } from 'react';

import { Head, router } from '@inertiajs/react';

import { PaginatedData } from '@/types';
import type { Location, Tire, Vehicle } from '@/types/catalog';
import type { SettingValue } from '@/types/setup';
import type { SetupBlueprint, TirePosition } from '@/types/setup-blueprint';
import type { SetupDefinition } from '@/types/setup-definition';

import { SETUP_TITLE_MAX_LENGTH, SURFACE_CONDITIONS_MAP } from '@/constants';

import * as webSetupRoutes from '@/routes/setups';
import * as webSetupWizardRoutes from '@/routes/setups/create';

import * as apiLocationRoutes from '@/routes/api/locations';
import * as apiDefinitionRoutes from '@/routes/api/setup-definitions';
import * as apiSetupRoutes from '@/routes/api/setups';
import * as apiTireRoutes from '@/routes/api/tires';
import * as apiVehicleRoutes from '@/routes/api/vehicles';
import * as apiVehicleBlueprintRoutes from '@/routes/api/vehicles/blueprint';
import * as apiVehiclePresetsRoutes from '@/routes/api/vehicles/presets';

import {
    type SetupConfigurationFormData,
    type SetupPresetValues,
    createInitialConfiguration,
    updateSettingConfiguration,
    updateTireConfiguration,
} from '@/lib/setup-configuration';

import useAxiosForm from '@/hooks/use-axios-form';

import SetupEditorLayout from '@/layouts/setup-editor-layout';

import {
    SetupDetails,
    SetupDetailsModal,
} from '@/components/modals/setup/setup-details-modal';
import SuccessModal from '@/components/modals/success-modal';
import SetupEditor from '@/components/setup/setup-editor';
import SetupHero from '@/components/ui/heroes/setup-hero';

interface SetupCreationProps {
    location_id: string;
    vehicle_id: string;
    surface_condition: string;
}

interface SetupConfigResponse {
    id: string;
}

interface VehiclePresetsResponse {
    id: string;
    setupBlueprintId: string;
    presets: Record<string, SetupPresetValues>;
}

interface SetupConfigFormData {
    location_id: string;
    vehicle_id: string;
    surface_condition: string;
    title: string;
    description: string;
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
    const { get: getLocation, isProcessing: isProcessingLocation } =
        useAxiosForm<Location>([]);
    const { get: getVehiclePresets, isProcessing: isProcessingVehiclePresets } =
        useAxiosForm<VehiclePresetsResponse>([]);
    const { get: getTires, isProcessing: isProcessingTires } = useAxiosForm<
        PaginatedData<Tire>
    >([]);

    const {
        data,
        setData,
        post: postConfiguration,
        isProcessing: isSaving,
        errors,
        clearErrors,
    } = useAxiosForm<SetupConfigResponse, SetupConfigFormData>({
        location_id,
        vehicle_id,
        surface_condition,
        title: '',
        description: '',
        configuration: {
            tires: {},
            settings: {},
        },
    });

    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [location, setLocation] = useState<Location | null>(null);
    const [vehiclePresets, setVehiclePresets] =
        useState<VehiclePresetsResponse | null>(null);
    const [tires, setTires] = useState<Tire[]>([]);
    const [blueprint, setBlueprint] = useState<SetupBlueprint | null>(null);
    const [definition, setDefinition] = useState<SetupDefinition | null>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [createdSetupId, setCreatedSetupId] = useState<string | null>(null);
    const [isConfigurationInitialized, setIsConfigurationInitialized] =
        useState(false);

    const hasGeneratedTitle = useRef(false);
    const redirectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => clearRedirectTimeout();
    }, []);

    useEffect(() => {
        // Clear data from a previous vehicle/location before loading the new
        // creation context.
        setVehicle(null);
        setLocation(null);
        setTires([]);
        setBlueprint(null);
        setDefinition(null);
        setVehiclePresets(null);
        setIsConfigurationInitialized(false);

        getDefinition(apiDefinitionRoutes.current.url(), {
            onSuccess: (response) => setDefinition(response.data),
        });

        getBlueprint(apiVehicleBlueprintRoutes.show.url(vehicle_id), {
            onSuccess: (response) => setBlueprint(response.data),
        });

        getVehicle(apiVehicleRoutes.show.url(vehicle_id), {
            onSuccess: (response) => setVehicle(response.data),
        });

        getVehiclePresets(apiVehiclePresetsRoutes.show.url(vehicle_id), {
            onSuccess: (response) => setVehiclePresets(response.data),
        });

        getLocation(apiLocationRoutes.show.url(location_id), {
            onSuccess: (response) => {
                setLocation(response.data);

                getTires(
                    apiTireRoutes.index.url({
                        query: {
                            ids: response.data.tireCompoundIds,
                        },
                    }),
                    {
                        onSuccess: (tireResponse) =>
                            setTires(tireResponse.data.data),
                    },
                );
            },
        });

        // Request helpers are provided by useAxiosForm; these IDs are the
        // request inputs that should trigger a reload when page context changes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [vehicle_id, location_id]);

    // Generate a useful initial title once the vehicle and location are known.
    // The ref prevents a user who intentionally clears the title from having it
    // silently populated again on a later render.
    useEffect(() => {
        if (!vehicle || !location || hasGeneratedTitle.current) return;

        hasGeneratedTitle.current = true;
        const vehicleName = [vehicle.manufacturer?.name, vehicle.name]
            .filter(Boolean)
            .join(' ');
        const suggestedTitle =
            `${vehicleName} - ${location.name} - ${SURFACE_CONDITIONS_MAP[surface_condition].text}`.slice(
                0,
                SETUP_TITLE_MAX_LENGTH,
            );

        setData((previous) => ({
            ...previous,
            title: previous.title.trim() ? previous.title : suggestedTitle,
        }));
    }, [vehicle, location, setData]);

    // Match the vehicle preset to the selected location's surface type.
    // Compare case-insensitively so API casing differences do not prevent a
    // match (the extracted preset keys are typically "Tarmac" and "Gravel").
    const selectedPreset = useMemo<SetupPresetValues | undefined>(() => {
        if (
            !blueprint ||
            !location?.surfaceType ||
            vehiclePresets?.setupBlueprintId !== blueprint.id
        ) {
            return undefined;
        }

        const surfaceType = location.presetSurfaceType.trim().toLowerCase();
        const matchingPreset = Object.entries(
            vehiclePresets.presets ?? {},
        ).find(
            ([presetSurface]) =>
                presetSurface.trim().toLowerCase() === surfaceType,
        );

        return matchingPreset?.[1];
    }, [blueprint, location?.surfaceType, vehiclePresets]);

    // Wait until the location and preset request have settled before applying
    // defaults. This prevents generic defaults from racing with the game data.
    // When no matching preset is available, the helper falls back to the
    // blueprint's minimum/first-option defaults.
    useEffect(() => {
        if (
            !blueprint ||
            isProcessingLocation ||
            isProcessingTires ||
            isProcessingVehiclePresets
        ) {
            return;
        }

        setData((previous) => ({
            ...previous,
            configuration: createInitialConfiguration(
                blueprint,
                selectedPreset,
            ),
        }));
        setIsConfigurationInitialized(true);
    }, [
        blueprint,
        selectedPreset,
        isProcessingLocation,
        isProcessingTires,
        isProcessingVehiclePresets,
        setData,
    ]);

    const changeTire = (position: TirePosition, tireId: string | undefined) => {
        if (!blueprint) return;

        setData((previous) => ({
            ...previous,
            configuration: updateTireConfiguration(
                blueprint,
                previous.configuration,
                position,
                tireId,
                selectedPreset,
            ),
        }));
    };

    const changeSetting = (
        path: string,
        value: SettingValue,
        mirroredPath?: string,
    ) => {
        if (!blueprint) return;

        setData((previous) => ({
            ...previous,
            configuration: updateSettingConfiguration(
                blueprint,
                previous.configuration,
                path,
                value,
                mirroredPath,
            ),
        }));
    };

    const resetConfiguration = () => {
        if (!blueprint) return;

        setData((previous) => ({
            ...previous,
            configuration: createInitialConfiguration(
                blueprint,
                selectedPreset,
            ),
        }));

        clearErrors();
    };

    const isLoading =
        isProcessingBlueprint ||
        isProcessingDefinition ||
        isProcessingLocation ||
        isProcessingTires ||
        isProcessingVehiclePresets ||
        !blueprint ||
        !definition ||
        !isConfigurationInitialized;

    const submitSetup = () => {
        if (!blueprint || isSaving || isLoading) return;

        postConfiguration(apiSetupRoutes.store.url(), {
            onSuccess: (response) => {
                const setupId = response.data.id;

                setCreatedSetupId(setupId);
                setShowSuccessModal(true);

                redirectTimeout.current = setTimeout(() => {
                    redirectTimeout.current = null;
                    router.visit(webSetupRoutes.show.url(setupId));
                }, 3000);
            },
        });
    };

    const applySetupDetails = (details: SetupDetails) => {
        setData((previous) => ({
            ...previous,
            ...details,
        }));
        setShowDetailsModal(false);
    };

    const clearRedirectTimeout = () => {
        if (redirectTimeout.current !== null) {
            clearTimeout(redirectTimeout.current);
            redirectTimeout.current = null;
        }
    };

    const handleManualRedirect = () => {
        clearRedirectTimeout();
        setShowSuccessModal(false);
    };

    return (
        <SetupEditorLayout>
            <Head title="Configure setup" />
            <div className="min-h-[calc(100dvh-4rem)] bg-surface">
                <SetupHero
                    location={location}
                    vehicle={vehicle}
                    surfaceCondition={surface_condition}
                    needsRevision={false}
                    mode="create"
                    title={data.title || 'Configure setup'}
                    description={data.description}
                    readOnly={false}
                    backLabel="Back to options"
                    backHref={webSetupWizardRoutes.options.url({
                        query: { location_id, vehicle_id },
                    })}
                    isLoading={isLoading}
                    isSaving={isSaving}
                    onReset={resetConfiguration}
                    onSave={submitSetup}
                    onEditDetails={() => setShowDetailsModal(true)}
                />
                <SetupEditor
                    mode="create"
                    readOnly={false}
                    location={location}
                    tires={tires}
                    blueprint={blueprint}
                    definition={definition}
                    configuration={data.configuration}
                    isLoading={isLoading}
                    errors={errors as Record<string, string>}
                    onTireChange={changeTire}
                    onSettingChange={changeSetting}
                />

                <SetupDetailsModal
                    isOpen={showDetailsModal}
                    title={data.title}
                    description={data.description}
                    errors={errors}
                    onClose={() => setShowDetailsModal(false)}
                    onSave={applySetupDetails}
                />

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
                    onRedirect={handleManualRedirect}
                    duration={3000}
                />
            </div>
        </SetupEditorLayout>
    );
}
