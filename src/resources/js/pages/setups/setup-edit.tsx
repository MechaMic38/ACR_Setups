import { useEffect, useRef, useState } from 'react';

import { Head, Link, router } from '@inertiajs/react';

import type { SettingValue, TirePosition } from '@/types';

import * as webProfileSetupRoutes from '@/routes/profile/setups';
import * as webSetupRoutes from '@/routes/setups';
import * as webUserSetupRoutes from '@/routes/users/setups';

import * as apiSetupConfigurationRoutes from '@/routes/api/setups/configuration';

import {
    type SetupConfigurationFormData,
    updateSettingConfiguration,
    updateTireConfiguration,
} from '@/lib/setup-configuration';

import useAxiosForm from '@/hooks/use-axios-form';
import useSetupData from '@/hooks/use-setup-data';

import SetupEditorLayout from '@/layouts/setup-editor-layout';

import SuccessModal from '@/components/modals/success-modal';
import SetupEditor from '@/components/setup/setup-editor';
import SetupHero from '@/components/ui/heroes/setup-hero';

interface SetupEditProps {
    setup_id: string;
}

interface SetupEditFormData {
    configuration: SetupConfigurationFormData;
}

const EMPTY_FORM: SetupEditFormData = {
    configuration: {
        tires: {},
        settings: {},
    },
};

function cloneConfiguration(
    configuration: SetupConfigurationFormData,
): SetupConfigurationFormData {
    return {
        tires: { ...configuration.tires },
        settings: { ...configuration.settings },
    };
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
                    href={webProfileSetupRoutes.index.url()}
                    className="hover:bg-primary-600 mt-5 inline-flex items-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition"
                >
                    Back to setups
                </Link>
            </div>
        </SetupEditorLayout>
    );
}

export default function SetupEdit({ setup_id }: SetupEditProps) {
    const {
        setup,
        blueprint,
        definition,
        vehicle,
        location,
        tires,
        isLoading: isLoadingSetupData,
        hasStartedLoading,
        isProcessingSetup,
        hasMissingAsset,
    } = useSetupData(setup_id);

    const {
        data,
        setData,
        patch: updateSetup,
        isProcessing: isSaving,
        errors,
        clearErrors,
    } = useAxiosForm<{ id: string }, SetupEditFormData>(EMPTY_FORM);

    const [originalConfiguration, setOriginalConfiguration] =
        useState<SetupConfigurationFormData | null>(null);
    const [initializedSetupId, setInitializedSetupId] = useState<string | null>(
        null,
    );

    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const redirectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const isConfigurationInitialized = Boolean(
        setup && initializedSetupId === setup.id,
    );

    useEffect(() => {
        return () => clearRedirectTimeout();
    }, []);

    useEffect(() => {
        if (!setup) return;

        const savedConfiguration = cloneConfiguration(setup.configuration);
        setOriginalConfiguration(savedConfiguration);
        setData({
            configuration: cloneConfiguration(savedConfiguration),
        });
        setInitializedSetupId(setup.id);
    }, [setup, setData]);

    const changeTire = (position: TirePosition, tireId: string | undefined) => {
        if (!blueprint || !isConfigurationInitialized) return;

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
        if (!blueprint || !isConfigurationInitialized) return;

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
        if (!originalConfiguration) return;

        setData((previous) => ({
            ...previous,
            configuration: cloneConfiguration(originalConfiguration),
        }));

        clearErrors();
    };

    const saveChanges = () => {
        if (!setup || !blueprint || isSaving || !isConfigurationInitialized) {
            return;
        }

        updateSetup(apiSetupConfigurationRoutes.update.url(setup.id), {
            onSuccess: () => {
                setShowSuccessModal(true);

                // Auto-redirect after 3 seconds
                redirectTimeout.current = setTimeout(() => {
                    redirectTimeout.current = null;
                    router.visit(webSetupRoutes.show.url(setup.id));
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

    if (setup && !setup.permissions.update) {
        return (
            <UnavailableState
                title="Editing unavailable"
                message="You do not have permission to edit this setup."
            />
        );
    }

    const gameVersion = setup
        ? setup.game_version.name || `Version ${setup.game_version.number}`
        : '';

    return (
        <SetupEditorLayout>
            <Head title="Edit setup" />
            <div className="min-h-[calc(100dvh-4rem)] bg-surface">
                <SetupHero
                    location={location}
                    vehicle={vehicle}
                    surfaceCondition={setup?.surfaceCondition || ''}
                    needsRevision={setup?.needsRevision ?? false}
                    mode="edit"
                    title={setup?.title ?? 'Edit Setup'}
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
                    isLoading={
                        isLoadingSetupData || !isConfigurationInitialized
                    }
                    isSaving={isSaving}
                    onReset={resetConfiguration}
                    onSave={saveChanges}
                />
                <SetupEditor
                    mode="edit"
                    readOnly={false}
                    location={location}
                    tires={tires}
                    blueprint={blueprint}
                    definition={definition}
                    configuration={data.configuration}
                    errors={errors as Record<string, string>}
                    onTireChange={changeTire}
                    onSettingChange={changeSetting}
                />

                <SuccessModal
                    isOpen={showSuccessModal}
                    title="Setup updated successfully!"
                    message="Your setup has been updated."
                    redirectUrl={webSetupRoutes.show.url(setup_id)}
                    redirectMessage="View setup now"
                    onRedirect={handleManualRedirect}
                    duration={3000}
                />
            </div>
        </SetupEditorLayout>
    );
}
