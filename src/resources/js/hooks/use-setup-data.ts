import { useEffect, useState } from 'react';

import type {
    Location,
    SetupBlueprint,
    SetupDefinition,
    Tire,
    Vehicle,
} from '@/types';

import * as apiLocationRoutes from '@/routes/api/locations';
import * as apiBlueprintRoutes from '@/routes/api/setup-blueprints';
import * as apiDefinitionRoutes from '@/routes/api/setup-definitions';
import * as apiSetupRoutes from '@/routes/api/setups';
import * as apiVehicleRoutes from '@/routes/api/vehicles';

import type { SetupConfigurationFormData } from '@/lib/setup-configuration';

import useAxiosForm from '@/hooks/use-axios-form';

export interface SetupPageResponse {
    id: string;
    title: string;
    description: string | null;
    surfaceCondition: string;
    createdAt: string;
    user: {
        id: string;
        username: string;
    };
    location: {
        id: string;
        name: string;
        description?: string | null;
        surfaceType?: string;
        tireCompoundIds?: string[];
        imgBannerPath?: string | null;
        imgBgPath?: string | null;
    };
    vehicle: {
        id: string;
        name: string;
        imgPath?: string | null;
    };
    configuration: SetupConfigurationFormData;
    game_version: {
        id: string;
        number: string | number;
        name: string;
        releasedAt: string | null;
        setupDefinitionId: string;
        isCurrent: boolean;
    };
    blueprint_id: string;
    needsRevision: boolean;
    permissions: {
        update: boolean;
        delete: boolean;
    };
}

interface UseSetupDataResult {
    setup: SetupPageResponse | null;
    blueprint: SetupBlueprint | null;
    definition: SetupDefinition | null;
    vehicle: Vehicle | null;
    location: Location | null;
    tires: Tire[];
    isLoading: boolean;
    hasStartedLoading: boolean;
    isProcessingSetup: boolean;
    hasMissingAsset: boolean;
}

/**
 * Loads a setup and the exact assets referenced by it. Both the show and edit
 * pages use this hook so the two pages cannot drift in their loading behavior.
 */
export default function useSetupData(setupId: string): UseSetupDataResult {
    const { get: getSetup, isProcessing: isProcessingSetup } =
        useAxiosForm<SetupPageResponse>([]);
    const { get: getBlueprint, isProcessing: isProcessingBlueprint } =
        useAxiosForm<SetupBlueprint>([]);
    const { get: getDefinition, isProcessing: isProcessingDefinition } =
        useAxiosForm<SetupDefinition>([]);
    const { get: getVehicle, isProcessing: isProcessingVehicle } =
        useAxiosForm<Vehicle>([]);
    const { get: getLocation, isProcessing: isProcessingLocation } =
        useAxiosForm<Location>([]);

    const [setup, setSetup] = useState<SetupPageResponse | null>(null);
    const [blueprint, setBlueprint] = useState<SetupBlueprint | null>(null);
    const [definition, setDefinition] = useState<SetupDefinition | null>(null);
    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [location, setLocation] = useState<Location | null>(null);
    const [tires, setTires] = useState<Tire[]>([]);
    const [hasStartedLoading, setHasStartedLoading] = useState(false);

    useEffect(() => {
        setHasStartedLoading(true);
        setSetup(null);
        setBlueprint(null);
        setDefinition(null);
        setVehicle(null);
        setLocation(null);
        setTires([]);

        getSetup(apiSetupRoutes.show.url(setupId), {
            onSuccess: (response) => {
                const savedSetup = response.data;
                setSetup(savedSetup);

                // Keep this as the ID-based blueprint lookup used by the show
                // page. If the application's generated route differs, adapt
                // this single call and both pages will use the corrected route.
                getBlueprint(
                    apiBlueprintRoutes.show.url(savedSetup.blueprint_id),
                    {
                        onSuccess: (blueprintResponse) =>
                            setBlueprint(blueprintResponse.data),
                    },
                );

                getDefinition(
                    apiDefinitionRoutes.show.url(
                        savedSetup.game_version.setupDefinitionId,
                    ),
                    {
                        onSuccess: (definitionResponse) =>
                            setDefinition(definitionResponse.data),
                    },
                );

                getVehicle(apiVehicleRoutes.show.url(savedSetup.vehicle.id), {
                    onSuccess: (vehicleResponse) =>
                        setVehicle(vehicleResponse.data),
                });

                getLocation(
                    apiLocationRoutes.show.url(savedSetup.location.id, {
                        query: { with_tires: true },
                    }),
                    {
                        onSuccess: (locationResponse) => {
                            setLocation(locationResponse.data);
                            setTires(locationResponse.data.tires ?? []);
                        },
                    },
                );
            },
        });
        // Request helpers are provided by useAxiosForm; setupId is the request
        // input that should trigger a reload when the page context changes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [setupId]);

    const isLoading =
        isProcessingSetup ||
        !setup ||
        isProcessingBlueprint ||
        isProcessingDefinition ||
        isProcessingVehicle ||
        isProcessingLocation;

    const hasMissingAsset =
        Boolean(setup) &&
        !isLoading &&
        (!blueprint || !definition || !vehicle || !location);

    return {
        setup,
        blueprint,
        definition,
        vehicle,
        location,
        tires,
        isLoading,
        hasStartedLoading,
        isProcessingSetup,
        hasMissingAsset,
    };
}
