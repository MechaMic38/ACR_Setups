import { useEffect, useState } from 'react';

import type { Location, Tire, Vehicle } from '@/types/catalog';
import { Setup } from '@/types/setup';
import type { SetupBlueprint } from '@/types/setup-blueprint';
import type { SetupDefinition } from '@/types/setup-definition';

import * as apiLocationRoutes from '@/routes/api/locations';
import * as apiBlueprintRoutes from '@/routes/api/setup-blueprints';
import * as apiDefinitionRoutes from '@/routes/api/setup-definitions';
import * as apiSetupRoutes from '@/routes/api/setups';

import useAxiosForm from '@/hooks/use-axios-form';

interface UseSetupDataResult {
    setup: Setup | null;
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
        useAxiosForm<Setup>([]);
    const { get: getBlueprint, isProcessing: isProcessingBlueprint } =
        useAxiosForm<SetupBlueprint>([]);
    const { get: getDefinition, isProcessing: isProcessingDefinition } =
        useAxiosForm<SetupDefinition>([]);
    const { get: getLocation, isProcessing: isProcessingLocation } =
        useAxiosForm<Location>([]);

    const [setup, setSetup] = useState<Setup | null>(null);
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
                setVehicle(savedSetup.vehicle);
                setLocation(savedSetup.location);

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

                getLocation(
                    apiLocationRoutes.show.url(savedSetup.location.id, {
                        query: { with_tires: true },
                    }),
                    {
                        onSuccess: (locationResponse) => {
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
