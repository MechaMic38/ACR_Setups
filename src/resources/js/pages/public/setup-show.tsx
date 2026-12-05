import { Head, Link, router } from "@inertiajs/react";

import * as webVehicleRoutes from "@/routes/vehicles";
import * as webProfileSetupsRoutes from "@/routes/profile/setups";
import * as webSetupEditRoutes from "@/routes/setups/edit";
import * as apiSetupRoutes from "@/routes/api/setups";
import useAxiosForm from "@/hooks/use-axios-form";
import useSetupData from "@/hooks/use-setup-data";
import SetupEditor from "@/components/setup/setup-editor";
import SetupEditorLayout from "@/layouts/setup-editor-layout";
import type { SetupConfigurationFormData } from "@/lib/setup-configuration";

interface SetupShowProps {
    setup_id: string;
}

function UnavailableState({ title, message }: { title: string; message: string }) {
    return (
        <SetupEditorLayout>
            <Head title={title} />
            <div className="mx-auto max-w-3xl px-6 py-16 text-center">
                <h1 className="text-xl font-bold text-onSurface">{title}</h1>
                <p className="mt-2 text-sm text-onSurface/60">{message}</p>
                <Link
                    href={webVehicleRoutes.index.url()}
                    className="mt-5 inline-flex items-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-600"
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

    const handleDelete = () => {
        if (!setup || !setup.permissions.delete || isDeleting) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete this setup? This action cannot be undone.",
        );
        if (!confirmed) return;

        deleteSetup(apiSetupRoutes.destroy.url(setup.id), {
            onSuccess: () => router.visit(webProfileSetupsRoutes.index.url()),
        });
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
        .filter((message) => message !== undefined && message !== null && message !== "")
        .map(String)
        .join(" ");
    const gameVersion = setup
        ? setup.game_version.name || `Version ${setup.game_version.number}`
        : "";

    return (
        <>
            <SetupEditor
                mode="view"
                title="Setup details"
                vehicle={vehicle}
                location={location}
                tires={tires}
                blueprint={blueprint}
                definition={definition}
                configuration={
                    setup?.configuration ??
                    ({ tires: {}, settings: {} } satisfies SetupConfigurationFormData)
                }
                surfaceCondition={setup?.surfaceCondition ?? ""}
                isLoading={isLoading}
                metadata={{
                    author: setup?.user.username,
                    createdAt: setup?.createdAt,
                    gameVersion,
                }}
                permissions={setup?.permissions}
                editHref={
                    setup?.permissions.update
                        ? webSetupEditRoutes.configuration.url(setup.id)
                        : undefined
                }
                onDelete={handleDelete}
                isDeleting={isDeleting}
                actionError={deleteError || null}
            />
        </>
    );
}
