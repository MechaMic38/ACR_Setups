import { useState } from 'react';

import { Head } from '@inertiajs/react';
import {
    FiCheckCircle,
    FiDatabase,
    FiInfo,
    FiUploadCloud,
} from 'react-icons/fi';

import { GameVersionImportReport } from '@/types/game-version-import';

import AdminLayout from '@/layouts/admin-layout';

import GameVersionImportModal from '@/components/modals/game-version/game-version-import-modal';
import Button from '@/components/ui/button';

const GameVersionIndex = () => {
    const [isImportOpen, setIsImportOpen] = useState(false);

    const [lastImport, setLastImport] =
        useState<GameVersionImportReport | null>(null);

    return (
        <AdminLayout>
            <Head title="Game Versions" />

            <div className="py-6">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}

                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-onSurface">
                            Game Version Management
                        </h1>

                        <p className="mt-1 text-onSurface/70">
                            Manage game versions, setup definitions and vehicle
                            blueprints.
                        </p>
                    </div>

                    {/* Latest Import Success */}

                    {lastImport && (
                        <div className="mb-6 flex items-start gap-4 rounded-xl border border-green-500/20 bg-green-500/5 p-5">
                            <div className="rounded-lg bg-green-500/10 p-3">
                                <FiCheckCircle className="text-xl text-green-500" />
                            </div>

                            <div>
                                <h3 className="font-semibold text-onSurface">
                                    Game version imported successfully
                                </h3>

                                <p className="mt-1 text-sm text-onSurface/70">
                                    {lastImport.version.name} (#
                                    {lastImport.version.number}) is now the
                                    current game version.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Import Card */}

                    <div className="overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer">
                        <div className="bg-linear-to-r from-surfaceContainerHigh to-surfaceContainer p-6">
                            <div className="flex items-center gap-4">
                                <div className="rounded-xl bg-primary/10 p-4">
                                    <FiDatabase className="text-2xl text-primary" />
                                </div>

                                <div>
                                    <h2 className="text-xl font-bold text-onSurface">
                                        Game Version Import
                                    </h2>

                                    <p className="mt-1 text-sm text-onSurface/70">
                                        Upload and import a new game release.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6 p-6">
                            <p className="max-w-3xl text-sm leading-relaxed text-onSurface/70">
                                Keep ACR Setups synchronized with the latest
                                game data. Upload an archive containing the new
                                game version's definitions, vehicle blueprints,
                                presets and catalog information.
                            </p>

                            {/* Workflow Overview */}

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                {[
                                    {
                                        number: '01',
                                        title: 'Upload',
                                        description:
                                            'Upload the ZIP containing the extracted game assets.',
                                        icon: FiUploadCloud,
                                    },
                                    {
                                        number: '02',
                                        title: 'Validate',
                                        description:
                                            'Run a dry-run and review all expected changes.',
                                        icon: FiCheckCircle,
                                    },
                                    {
                                        number: '03',
                                        title: 'Import',
                                        description:
                                            'Confirm the operation and publish the new version.',
                                        icon: FiDatabase,
                                    },
                                ].map((step) => {
                                    const Icon = step.icon;

                                    return (
                                        <div
                                            key={step.number}
                                            className="rounded-xl border border-surfaceContainerHigh bg-surface p-5"
                                        >
                                            <div className="mb-4 flex items-center justify-between">
                                                <div className="rounded-lg bg-primary/10 p-3">
                                                    <Icon className="text-xl text-primary" />
                                                </div>

                                                <span className="text-sm font-semibold text-onSurface/30">
                                                    {step.number}
                                                </span>
                                            </div>

                                            <h3 className="font-semibold text-onSurface">
                                                {step.title}
                                            </h3>

                                            <p className="mt-2 text-sm text-onSurface/60">
                                                {step.description}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Information */}

                            <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
                                <FiInfo className="mt-0.5 shrink-0 text-primary" />

                                <div>
                                    <p className="text-sm font-medium text-onSurface">
                                        Import safety
                                    </p>

                                    <p className="mt-1 text-sm text-onSurface/60">
                                        Every upload must successfully pass
                                        validation before it can be imported.
                                        The actual import requires explicit
                                        administrator confirmation.
                                    </p>
                                </div>
                            </div>

                            {/* Action */}

                            <div className="flex justify-end">
                                <Button
                                    onClick={() => setIsImportOpen(true)}
                                    variant="primary"
                                    appearance="solid"
                                    size="lg"
                                >
                                    <FiUploadCloud className="mr-2" />
                                    Import Game Version
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Import Wizard */}

            <GameVersionImportModal
                isOpen={isImportOpen}
                onClose={() => setIsImportOpen(false)}
                onSuccess={setLastImport}
            />
        </AdminLayout>
    );
};

export default GameVersionIndex;
