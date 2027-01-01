import { useEffect, useState } from 'react';

import { PaginatedData } from '@/types';
import type { Tire } from '@/types/catalog';
import { SetupDetail } from '@/types/setup';
import type { SetupBlueprint } from '@/types/setup-blueprint';
import type { SetupDefinition } from '@/types/setup-definition';

import * as apiBlueprintRoutes from '@/routes/api/setup-blueprints';
import * as apiDefinitionRoutes from '@/routes/api/setup-definitions';
import * as apiSetupRoutes from '@/routes/api/setups';
import * as apiTireRoutes from '@/routes/api/tires';

import useAxiosForm from '@/hooks/use-axios-form';

interface UseSetupDataResult {
    setup: SetupDetail | null;
    blueprint: SetupBlueprint | null;
    definition: SetupDefinition | null;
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
        useAxiosForm<SetupDetail>([]);
    const { get: getBlueprint, isProcessing: isProcessingBlueprint } =
        useAxiosForm<SetupBlueprint>([]);
    const { get: getDefinition, isProcessing: isProcessingDefinition } =
        useAxiosForm<SetupDefinition>([]);
    const { get: getTires, isProcessing: isProcessingTires } = useAxiosForm<
        PaginatedData<Tire>
    >([]);

    const [setup, setSetup] = useState<SetupDetail | null>(null);
    const [blueprint, setBlueprint] = useState<SetupBlueprint | null>(null);
    const [definition, setDefinition] = useState<SetupDefinition | null>(null);
    const [tires, setTires] = useState<Tire[]>([]);
    const [hasStartedLoading, setHasStartedLoading] = useState(false);

    useEffect(() => {
        setHasStartedLoading(true);
        setSetup(null);
        setBlueprint(null);
        setDefinition(null);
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

                getTires(
                    apiTireRoutes.index.url({
                        query: {
                            ids: savedSetup.location.tireCompoundIds,
                        },
                    }),
                    {
                        onSuccess: (tiresResponse) =>
                            setTires(tiresResponse.data.data),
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
        isProcessingTires;

    const hasMissingAsset =
        Boolean(setup) && !isLoading && (!blueprint || !definition);

    return {
        setup,
        blueprint,
        definition,
        tires,
        isLoading,
        hasStartedLoading,
        isProcessingSetup,
        hasMissingAsset,
    };
}
