import { useState } from 'react';

import { Head, Link, router } from '@inertiajs/react';

import * as webProfileSetupsRoutes from '@/routes/profile/setups';
import * as webSetupEditRoutes from '@/routes/setups/edit';
import * as webSetupRevisionRoutes from '@/routes/setups/revise';
import * as webUserSetupRoutes from '@/routes/users/setups';
import * as webVehicleRoutes from '@/routes/vehicles';

import type { SetupConfigurationFormData } from '@/lib/setup-configuration';

import useAxiosForm from '@/hooks/use-axios-form';
import useSetupData from '@/hooks/use-setup-data';

import SetupEditorLayout from '@/layouts/setup-editor-layout';

import SetupDeleteModal from '@/components/modals/setup/setup-delete-modal';
import { SetupDetailsModal } from '@/components/modals/setup/setup-details-modal';
import SuccessModal from '@/components/modals/success-modal';
import SetupEditor from '@/components/setup/setup-editor';
import SetupHero from '@/components/ui/heroes/setup-hero';

interface SetupShowProps {
    setup_id: string;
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
                    className="hover:bg-primary-600 mt-5 inline-flex items-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition"
                >
                    Back to setups
                </Link>
            </div>
        </SetupEditorLayout>
    );
}

export default function SetupShow({ setup_id }: SetupShowProps) {
    const {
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
    } = useSetupData(setup_id);
    const {
        delete: deleteSetup,
        isProcessing: isDeleting,
        errors: deleteErrors,
    } = useAxiosForm<unknown>([]);

    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const onDeleteSetup = () => {
        setIsDeleteOpen(true);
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

    const deleteError = Object.values(deleteErrors ?? {})
        .filter(
            (message) =>
                message !== undefined && message !== null && message !== '',
        )
        .map(String)
        .join(' ');

    const gameVersion = setup
        ? setup.game_version.name || `Version ${setup.game_version.number}`
        : '';

    return (
        <SetupEditorLayout>
            <Head title="Setup details" />
            <div className="min-h-[calc(100dvh-4rem)] bg-surface">
                <SetupHero
                    location={location}
                    vehicle={vehicle}
                    surfaceCondition={setup?.surfaceCondition ?? ''}
                    needsRevision={setup?.needsRevision ?? false}
                    mode="view"
                    title={setup?.title ?? 'Setup details'}
                    description={setup?.description ?? ''}
                    readOnly={true}
                    metadata={{
                        author: setup?.user.username,
                        createdAt: setup?.createdAt,
                        gameVersion: gameVersion,
                    }}
                    permissions={setup?.permissions}
                    userHref={
                        setup?.user
                            ? webUserSetupRoutes.index.url(setup?.user.id)
                            : undefined
                    }
                    editHref={
                        setup?.permissions.update
                            ? webSetupEditRoutes.configuration.url(setup.id)
                            : undefined
                    }
                    reviseHref={
                        setup?.permissions.update
                            ? webSetupRevisionRoutes.configuration.url(setup.id)
                            : undefined
                    }
                    isLoading={isLoading}
                    isDeleting={isDeleting}
                    onDelete={onDeleteSetup}
                    onEditDetails={() => setShowDetailsModal(true)}
                />

                <SetupEditor
                    mode="view"
                    readOnly={true}
                    location={location}
                    tires={tires}
                    blueprint={blueprint}
                    definition={definition}
                    configuration={
                        setup?.configuration ??
                        ({
                            tires: {},
                            settings: {},
                        } satisfies SetupConfigurationFormData)
                    }
                    isLoading={isLoading}
                    actionError={deleteError || null}
                />

                <SetupDetailsModal
                    isOpen={showDetailsModal}
                    title={setup?.title || ''}
                    description={setup?.description || ''}
                    onClose={() => setShowDetailsModal(false)}
                    onSave={() => {}}
                />

                {/* Delete Setup Modal */}
                <SetupDeleteModal
                    isOpen={isDeleteOpen}
                    setupId={setup?.id || null}
                    onClose={() => setIsDeleteOpen(false)}
                    onSuccess={() => {
                        setIsDeleteOpen(false);
                        setShowSuccessModal(true);

                        // Auto-redirect after 3 seconds
                        setTimeout(() => {
                            router.visit(webProfileSetupsRoutes.index.url());
                        }, 3000);
                    }}
                />

                {/* Success Modal */}
                <SuccessModal
                    isOpen={showSuccessModal}
                    title="Setup Deleted Successfully!"
                    message="Your setup has been deleted and is no longer available. Redirecting to your setup page..."
                    redirectUrl={webProfileSetupsRoutes.index.url()}
                    redirectMessage="Go back to setups"
                    onRedirect={() => setShowSuccessModal(false)}
                    duration={3000}
                />
            </div>
        </SetupEditorLayout>
    );
}
