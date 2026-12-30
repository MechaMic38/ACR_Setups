import { useEffect, useRef, useState } from 'react';

import { Head, Link, router } from '@inertiajs/react';

import { SetupSummary } from '@/types';

import * as webProfileSetupsRoutes from '@/routes/profile/setups';
import * as webSetupEditRoutes from '@/routes/setups/edit';
import * as webSetupRevisionRoutes from '@/routes/setups/revise';
import * as webUserSetupRoutes from '@/routes/users/setups';
import * as webVehicleRoutes from '@/routes/vehicles';

import * as apiSetupsRoutes from '@/routes/api/setups';

import type { SetupConfigurationFormData } from '@/lib/setup-configuration';

import useAxiosForm from '@/hooks/use-axios-form';
import useSetupData from '@/hooks/use-setup-data';

import SetupEditorLayout from '@/layouts/setup-editor-layout';

import SetupDeleteModal from '@/components/modals/setup/setup-delete-modal';
import {
    SetupDetails,
    SetupDetailsModal,
} from '@/components/modals/setup/setup-details-modal';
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
        tires,
        isLoading,
        hasStartedLoading,
        isProcessingSetup,
        hasMissingAsset,
    } = useSetupData(setup_id);
    const {
        data: detailsData,
        setData: setDetailsData,
        patch: patchSetupDetails,
        isProcessing: isUpdatingDetails,
        errors: detailsErrors,
        clearErrors: clearDetailsErrors,
    } = useAxiosForm<SetupSummary, SetupDetails>({
        title: '',
        description: '',
    });

    const [updatedDetails, setUpdatedDetails] = useState<SetupDetails | null>(
        null,
    );
    const [pendingDetails, setPendingDetails] = useState<SetupDetails | null>(
        null,
    );

    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const redirectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => clearRedirectTimeout();
    }, []);

    useEffect(() => {
        if (!setup || !pendingDetails || isUpdatingDetails) {
            return;
        }

        // Ensure the form state contains the latest submitted values.
        if (
            detailsData.title !== pendingDetails.title ||
            detailsData.description !== pendingDetails.description
        ) {
            return;
        }

        const details = pendingDetails;

        patchSetupDetails(apiSetupsRoutes.update.url(setup.id), {
            onSuccess: () => {
                setUpdatedDetails(details);
                setShowDetailsModal(false);
            },
        });

        // The request has now been dispatched. A failed request leaves
        // the modal open, and the user can submit again.
        setPendingDetails(null);
    }, [
        setup,
        detailsData,
        pendingDetails,
        isUpdatingDetails,
        patchSetupDetails,
    ]);

    const onDeleteSetup = () => {
        setIsDeleteOpen(true);
    };

    const saveSetupDetails = (details: SetupDetails) => {
        if (!setup || !setup.permissions.update || isUpdatingDetails) {
            return;
        }

        clearDetailsErrors();

        setDetailsData(details);
        setPendingDetails(details);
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

    const gameVersion = setup
        ? setup.game_version.name || `Version ${setup.game_version.number}`
        : '';

    const displayedTitle =
        updatedDetails?.title ?? setup?.title ?? 'Setup details';

    const displayedDescription =
        updatedDetails?.description ?? setup?.description ?? '';

    return (
        <SetupEditorLayout>
            <Head title={displayedTitle} />
            <div className="min-h-[calc(100dvh-4rem)] bg-surface">
                <SetupHero
                    location={setup?.location ?? null}
                    vehicle={setup?.vehicle ?? null}
                    surfaceCondition={setup?.surfaceCondition ?? ''}
                    needsRevision={setup?.needsRevision ?? false}
                    mode="view"
                    title={displayedTitle}
                    description={displayedDescription}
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
                    onDelete={onDeleteSetup}
                    onEditDetails={
                        setup?.permissions.update
                            ? () => setShowDetailsModal(true)
                            : undefined
                    }
                />

                <SetupEditor
                    mode="view"
                    readOnly={true}
                    location={setup?.location ?? null}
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
                />

                <SetupDetailsModal
                    isOpen={showDetailsModal}
                    title={displayedTitle}
                    description={displayedDescription}
                    isSaving={isUpdatingDetails}
                    errors={detailsErrors}
                    onClose={() => {
                        if (!isUpdatingDetails) {
                            setShowDetailsModal(false);
                        }
                    }}
                    onSave={saveSetupDetails}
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
                        redirectTimeout.current = setTimeout(() => {
                            redirectTimeout.current = null;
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
                    onRedirect={handleManualRedirect}
                    duration={3000}
                />
            </div>
        </SetupEditorLayout>
    );
}
