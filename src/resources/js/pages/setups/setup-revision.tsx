import { useEffect, useMemo, useRef, useState } from 'react';

import { Head, Link, router } from '@inertiajs/react';

import type { SettingValue } from '@/types/setup';
import type { SetupBlueprint, TirePosition } from '@/types/setup-blueprint';
import type { SetupDefinition } from '@/types/setup-definition';
import type { SetupRevisionAnalysis } from '@/types/setup-revision';

import * as webSetupRoutes from '@/routes/setups';
import * as webUserSetupRoutes from '@/routes/users/setups';
import * as webVehicleRoutes from '@/routes/vehicles';

import * as apiDefinitionRoutes from '@/routes/api/setup-definitions';
import * as apiSetupRevisionRoutes from '@/routes/api/setups/revision';
import * as apiVehicleBlueprintRoutes from '@/routes/api/vehicles/blueprint';

import {
    type SetupConfigurationFormData,
    createRevisionConfiguration,
    updateSettingConfiguration,
    updateTireConfiguration,
} from '@/lib/setup-configuration';

import useAxiosForm from '@/hooks/use-axios-form';
import useSetupData from '@/hooks/use-setup-data';

import SetupEditorLayout from '@/layouts/setup-editor-layout';

import SuccessModal from '@/components/modals/success-modal';
import SetupEditor from '@/components/setup/setup-editor';
import SetupHero from '@/components/ui/heroes/setup-hero';

interface SetupRevisionPageProps {
    setup_id: string;
}

interface SetupRevisionFormData {
    configuration: SetupConfigurationFormData;
}

function UnavailableState({
    title,
    message,
}: {
    title: string;
    message: string;
}) {
    return (
        <SetupEditorLayout>
            <Head title={title} />
            <div className="mx-auto max-w-3xl px-6 py-16 text-center">
                <h1 className="text-xl font-bold text-onSurface">{title}</h1>
                <p className="mt-2 text-sm text-onSurface/60">{message}</p>
                <Link
                    href={webVehicleRoutes.index.url()}
                    className="hover:bg-primary-600 mt-5 inline-flex items-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-surfaceContainer transition"
                >
                    Back to setups
                </Link>
            </div>
        </SetupEditorLayout>
    );
}

export default function SetupRevisionPage({
    setup_id,
}: SetupRevisionPageProps) {
    const {
        setup,
        tires,
        isLoading,
        hasStartedLoading,
        isProcessingSetup,
        hasMissingAsset,
    } = useSetupData(setup_id);

    const {
        get: getRevisionAnalysis,
        isProcessing: isProcessingAnalysis,
        errors: analysisErrors,
    } = useAxiosForm<SetupRevisionAnalysis>([]);
    const { get: getBlueprint, isProcessing: isProcessingBlueprint } =
        useAxiosForm<SetupBlueprint>([]);
    const { get: getDefinition, isProcessing: isProcessingDefinition } =
        useAxiosForm<SetupDefinition>([]);

    const {
        data,
        setData,
        patch: patchRevision,
        isProcessing: isSaving,
        errors,
        clearErrors,
    } = useAxiosForm<{ id: string }, SetupRevisionFormData>({
        configuration: {
            tires: {},
            settings: {},
        },
    });

    const [revisionAnalysis, setRevisionAnalysis] =
        useState<SetupRevisionAnalysis | null>(null);
    const [blueprint, setBlueprint] = useState<SetupBlueprint | null>(null);
    const [definition, setDefinition] = useState<SetupDefinition | null>(null);
    const [initialConfiguration, setInitialConfiguration] =
        useState<SetupConfigurationFormData | null>(null);
    const [isConfigurationInitialized, setIsConfigurationInitialized] =
        useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const redirectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => clearRedirectTimeout();
    }, []);

    useEffect(() => {
        setRevisionAnalysis(null);
        setBlueprint(null);
        setDefinition(null);
        setInitialConfiguration(null);
        setIsConfigurationInitialized(false);

        getDefinition(apiDefinitionRoutes.current.url(), {
            onSuccess: (response) => setDefinition(response.data),
        });

        getRevisionAnalysis(apiSetupRevisionRoutes.show.url(setup_id), {
            onSuccess: (response) => setRevisionAnalysis(response.data),
        });
        // Request helpers are provided by useAxiosForm; setup_id is the
        // request input that should trigger a fresh analysis.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [setup_id]);

    // Fetch the vehicle's latest blueprint explicitly. The setup itself may
    // have been created against an older blueprint, which is exactly what this
    // page is intended to revise.
    useEffect(() => {
        if (!setup?.vehicle?.id || setup?.id !== setup_id) return;

        setBlueprint(null);
        getBlueprint(apiVehicleBlueprintRoutes.show.url(setup.vehicle.id), {
            onSuccess: (response) => setBlueprint(response.data),
        });
        // Request helpers are provided by useAxiosForm; vehicle.id is the
        // request input that should trigger a fresh blueprint load.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [setup_id, setup?.id, setup?.vehicle?.id]);

    // Preserve all existing values that the new blueprint still recognizes.
    // New settings receive defaults, while removed settings are kept only in
    // the analysis report so they can be shown to the user before submission.
    useEffect(() => {
        if (setup?.id !== setup_id || !setup || !blueprint || !revisionAnalysis)
            return;

        const initial = createRevisionConfiguration(
            blueprint,
            setup.configuration ?? { tires: {}, settings: {} },
        );

        setInitialConfiguration(initial);
        setData((previous) => ({
            ...previous,
            configuration: initial,
        }));
        setIsConfigurationInitialized(true);
    }, [
        setup_id,
        setup?.id,
        setup?.configuration,
        blueprint?.id,
        revisionAnalysis,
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

    // The API analysis describes the original stored configuration. Reflect
    // changes made in this draft so resolved fields stop showing stale errors.
    // The server will perform authoritative validation again on submission.
    const displayRevisionAnalysis =
        useMemo<SetupRevisionAnalysis | null>(() => {
            if (!revisionAnalysis || !initialConfiguration)
                return revisionAnalysis;

            const settings = { ...revisionAnalysis.settings };
            for (const [path, field] of Object.entries(settings)) {
                if (field.status === 'new' || field.status === 'removed')
                    continue;

                const hasCurrentValue = Object.prototype.hasOwnProperty.call(
                    data.configuration.settings,
                    path,
                );
                const currentValue = data.configuration.settings[path];
                const originalValue = initialConfiguration.settings[path];

                if (!hasCurrentValue || currentValue === undefined) {
                    settings[path] = {
                        ...field,
                        status: 'missing',
                        errors: field.errors,
                    };
                } else if (currentValue !== originalValue) {
                    settings[path] = {
                        ...field,
                        value: currentValue,
                        status: 'compatible',
                        errors: [],
                    };
                }
            }

            const tires = { ...revisionAnalysis.tires };
            for (const position of Object.keys(tires) as TirePosition[]) {
                const field = tires[position];
                if (!field) continue;

                const currentValue = data.configuration.tires[position];
                const originalValue = initialConfiguration.tires[position];

                if (currentValue === undefined) {
                    tires[position] = {
                        ...field,
                        value: null,
                        status: 'missing',
                        errors: field.errors,
                    };
                } else if (currentValue !== originalValue) {
                    tires[position] = {
                        ...field,
                        value: currentValue,
                        status: 'compatible',
                        errors: [],
                    };
                }
            }

            return { ...revisionAnalysis, tires, settings };
        }, [revisionAnalysis, initialConfiguration, data.configuration]);

    const resetConfiguration = () => {
        if (!initialConfiguration || isSaving) return;

        setData((previous) => ({
            ...previous,
            configuration: {
                tires: { ...initialConfiguration.tires },
                settings: { ...initialConfiguration.settings },
            },
        }));

        clearErrors();
    };

    const submitRevision = () => {
        if (!setup || !isConfigurationInitialized || isSaving) return;

        patchRevision(apiSetupRevisionRoutes.revise.url(setup_id), {
            onSuccess: () => {
                setShowSuccessModal(true);

                // Auto-redirect after 3 seconds
                redirectTimeout.current = setTimeout(() => {
                    redirectTimeout.current = null;
                    router.visit(webSetupRoutes.show.url(setup_id));
                }, 3000);
            },
        });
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

    if (hasStartedLoading && !setup && !isProcessingSetup) {
        return (
            <UnavailableState
                title="Setup unavailable"
                message="This setup could not be loaded. It may have been deleted or you may not have access to it."
            />
        );
    }

    if (hasMissingAsset) {
        return (
            <UnavailableState
                title="Setup assets unavailable"
                message="The setup was found, but one or more referenced assets could not be loaded."
            />
        );
    }

    if (setup?.permissions?.update === false) {
        return (
            <UnavailableState
                title="Revision unavailable"
                message="You do not have permission to revise this setup."
            />
        );
    }

    const analysisError = Object.values(analysisErrors ?? {})
        .filter(
            (message) =>
                message !== undefined && message !== null && message !== '',
        )
        .map(String)
        .join(' ');

    if (
        !isProcessingDefinition &&
        !isProcessingAnalysis &&
        !revisionAnalysis &&
        analysisError
    ) {
        return (
            <UnavailableState
                title="Revision analysis unavailable"
                message={analysisError}
            />
        );
    }

    const gameVersion = setup
        ? setup.game_version.name || `Version ${setup.game_version.number}`
        : '';

    return (
        <SetupEditorLayout>
            <Head title="Revise setup" />
            <div className="min-h-[calc(100dvh-4rem)] bg-surface">
                <SetupHero
                    location={setup?.location ?? null}
                    vehicle={setup?.vehicle ?? null}
                    surfaceCondition={setup?.surfaceCondition ?? ''}
                    needsRevision={setup?.needsRevision ?? false}
                    mode="revision"
                    title={setup?.title ?? 'Revise Setup'}
                    description={setup?.description ?? ''}
                    readOnly={false}
                    metadata={{
                        author: setup?.user.username,
                        createdAt: setup?.createdAt,
                        gameVersion: gameVersion,
                    }}
                    permissions={setup?.permissions}
                    backLabel="Back to setup"
                    userHref={
                        setup?.user
                            ? webUserSetupRoutes.index.url(setup?.user.id)
                            : undefined
                    }
                    backHref={
                        setup ? webSetupRoutes.show.url(setup.id) : undefined
                    }
                    isLoading={isLoading}
                    isSaving={isSaving}
                    onReset={resetConfiguration}
                    onSave={submitRevision}
                />
                <SetupEditor
                    key={setup_id}
                    mode="revision"
                    readOnly={false}
                    location={setup?.location ?? null}
                    tires={tires}
                    blueprint={blueprint}
                    definition={definition}
                    configuration={data.configuration}
                    revisionAnalysis={displayRevisionAnalysis ?? undefined}
                    isLoading={
                        isLoading ||
                        isProcessingAnalysis ||
                        isProcessingBlueprint ||
                        setup?.id !== setup_id ||
                        !blueprint ||
                        !revisionAnalysis ||
                        !isConfigurationInitialized
                    }
                    errors={errors as Record<string, string>}
                    onTireChange={changeTire}
                    onSettingChange={changeSetting}
                    actionError={analysisError || null}
                />

                <SuccessModal
                    isOpen={showSuccessModal}
                    title="Setup revised successfully!"
                    message="Your setup has been updated to the current game version."
                    redirectUrl={
                        setup ? webSetupRoutes.show.url(setup.id) : undefined
                    }
                    redirectMessage="View revised setup"
                    onRedirect={handleManualRedirect}
                    duration={3000}
                />
            </div>
        </SetupEditorLayout>
    );
}
