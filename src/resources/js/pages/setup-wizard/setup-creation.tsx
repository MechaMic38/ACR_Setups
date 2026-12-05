import * as webSetupRoutes from "@/routes/setups";
import * as webSetupWizardRoutes from "@/routes/setups/create";
import * as apiDefinitionRoutes from "@/routes/api/setup-definitions";
import * as apiLocationRoutes from "@/routes/api/locations";
import * as apiSetupRoutes from "@/routes/api/setups";
import * as apiVehicleRoutes from "@/routes/api/vehicles";
import * as apiVehicleBlueprintRoutes from "@/routes/api/vehicles/blueprint";
import { useEffect, useState } from "react";

import useAxiosForm from "@/hooks/use-axios-form";
import type {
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
import SetupEditor from "@/components/setup/setup-editor";
import SuccessModal from "@/components/modals/success-modal";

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
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [createdSetupId, setCreatedSetupId] = useState<string | null>(null);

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
        // Request helpers are provided by useAxiosForm; these IDs are the
        // request inputs that should trigger a reload when page context changes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [vehicle_id, location_id]);

    // Creation starts from defaults. The viewer deliberately does not use this
    // helper: it displays the persisted configuration without normalization.
    useEffect(() => {
        if (!blueprint) return;

        setData((previous) => ({
            ...previous,
            configuration: createInitialConfiguration(blueprint),
        }));
    }, [blueprint, setData]);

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

    const isLoading =
        isProcessingBlueprint ||
        isProcessingDefinition ||
        !blueprint ||
        !definition;

    const submitSetup = () => {
        if (!blueprint || isSaving || isLoading) return;

        postConfiguration(apiSetupRoutes.store.url(), {
            onSuccess: (response) => {
                setCreatedSetupId(response.data.id);
                setShowSuccessModal(true);
            },
        });
    };

    return (
        <>
            <SetupEditor
                mode="create"
                title="Configure setup"
                vehicle={vehicle}
                location={location}
                tires={tires}
                blueprint={blueprint}
                definition={definition}
                configuration={data.configuration}
                surfaceCondition={surface_condition}
                isLoading={isLoading}
                isSaving={isSaving}
                errors={errors as Record<string, unknown>}
                backHref={webSetupWizardRoutes.options.url({
                    query: { location_id, vehicle_id },
                })}
                backLabel="Back to options"
                onTireChange={changeTire}
                onSettingChange={changeSetting}
                onReset={resetConfiguration}
                onSave={submitSetup}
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
                onRedirect={() => setShowSuccessModal(false)}
                duration={3000}
            />
        </>
    );
}
