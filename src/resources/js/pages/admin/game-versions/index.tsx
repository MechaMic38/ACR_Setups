import { useCallback, useEffect, useRef, useState } from 'react';

import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    FiAlertCircle,
    FiArchive,
    FiCalendar,
    FiCheckCircle,
    FiClock,
    FiDatabase,
    FiEye,
    FiRefreshCw,
    FiUploadCloud,
} from 'react-icons/fi';

import type {
    ApiResponse,
    CurrentGameVersion,
    GameVersionImport,
    GameVersionImportStatus,
} from '@/types/game-version-import';
import { PaginatedData } from '@/types/pagination';

import * as apiGameVersionImportRoutes from '@/routes/api/game-version-imports';
import * as apiGameVersionRoutes from '@/routes/api/game-versions';

import AdminLayout from '@/layouts/admin-layout';

import GameVersionImportDetailsModal from '@/components/modals/game-version/game-version-import-details-modal';
import GameVersionImportModal from '@/components/modals/game-version/game-version-import-modal';
import Pagination from '@/components/pagination';
import Button from '@/components/ui/button';

interface LaravelPaginator<T> {
    current_page: number;
    data: T[];
    first_page_url: string | null;
    from: number | null;
    last_page: number;
    last_page_url: string | null;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

const createEmptyData = (): PaginatedData<GameVersionImport> => ({
    data: [],
    links: {},
    meta: {
        current_page: 1,
        from: 0,
        last_page: 1,
        links: [],
        path: '',
        per_page: 10,
        to: 0,
        total: 0,
    },
});

const normalizePagination = <T,>(
    response: LaravelPaginator<T>,
): PaginatedData<T> => ({
    data: response.data,

    links: {
        first: response.first_page_url,
        last: response.last_page_url,
        prev: response.prev_page_url,
        next: response.next_page_url,
    },

    meta: {
        current_page: response.current_page,
        from: response.from ?? 0,
        last_page: response.last_page,
        links: response.links,
        path: response.path,
        per_page: response.per_page,
        to: response.to ?? 0,
        total: response.total,
    },
});

const STATUS_STYLES: Record<
    GameVersionImportStatus,
    { label: string; className: string }
> = {
    pending: {
        label: 'Pending',
        className: 'bg-surfaceContainerHigh text-onSurface/70',
    },
    processing: {
        label: 'Processing',
        className: 'bg-primary/10 text-primary',
    },
    validated: {
        label: 'Validated',
        className: 'bg-blue-500/10 text-blue-400',
    },
    completed: {
        label: 'Completed',
        className: 'bg-green-500/10 text-green-500',
    },
    failed: {
        label: 'Failed',
        className: 'bg-errorContainer/30 text-onErrorContainer',
    },
};

const formatDate = (date: string | null): string => {
    if (!date) return '—';

    return new Date(date).toLocaleString();
};

const formatFileSize = (bytes: number): string => {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const GameVersionIndex = () => {
    const [currentVersion, setCurrentVersion] =
        useState<CurrentGameVersion | null>(null);

    const [importsData, setImportsData] =
        useState<PaginatedData<GameVersionImport>>(createEmptyData());

    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const [isImportOpen, setIsImportOpen] = useState(false);

    const [selectedImportId, setSelectedImportId] = useState<string | null>(
        null,
    );

    const currentPageRef = useRef(1);
    const requestIdRef = useRef(0);
    const isRequestInProgress = useRef(false);

    /**
     * Fetch current game version and import history.
     */
    const refreshDashboard = useCallback(async (page?: number) => {
        const requestedPage = page ?? currentPageRef.current;

        currentPageRef.current = requestedPage;

        const requestId = ++requestIdRef.current;

        setIsRefreshing(true);

        try {
            const params = new URLSearchParams({
                page: requestedPage.toString(),
                per_page: '10',
            });

            const [versionResponse, importsResponse] = await Promise.all([
                axios.get<ApiResponse<CurrentGameVersion | null>>(
                    apiGameVersionRoutes.current.url(),
                ),
                axios.get<ApiResponse<LaravelPaginator<GameVersionImport>>>(
                    `${apiGameVersionImportRoutes.index.url()}?${params.toString()}`,
                ),
            ]);

            // Ignore outdated responses.
            if (requestId !== requestIdRef.current) {
                return;
            }

            setCurrentVersion(versionResponse.data);

            setImportsData(normalizePagination(importsResponse.data.data));
        } catch (error) {
            if (requestId === requestIdRef.current) {
                console.error(
                    'Unable to refresh game version dashboard:',
                    error,
                );
            }
        } finally {
            if (requestId === requestIdRef.current) {
                setIsInitialLoading(false);
                setIsRefreshing(false);
            }
        }
    }, []);

    // Initial dashboard load.
    useEffect(() => {
        void refreshDashboard(1);
    }, [refreshDashboard]);

    /**
     * Poll the dashboard while an import is processing.
     */
    const hasProcessingImport = importsData.data.some(
        (item) => item.status === 'processing',
    );

    useEffect(() => {
        if (!hasProcessingImport) {
            return;
        }

        const interval = window.setInterval(() => {
            void refreshDashboard();
        }, 5000);

        return () => window.clearInterval(interval);
    }, [hasProcessingImport, refreshDashboard]);

    /**
     * Handle pagination.
     */
    const handlePageChange = (url: string) => {
        const urlObject = new URL(url, window.location.origin);
        const page = Number(urlObject.searchParams.get('page') ?? 1);

        void refreshDashboard(page);
    };

    /**
     * Open import details.
     */
    const handleShowImport = (item: GameVersionImport) => {
        setSelectedImportId(item.id);
    };

    /**
     * Close import details and refresh the dashboard.
     */
    const handleCloseDetails = () => {
        setSelectedImportId(null);
        void refreshDashboard();
    };

    /**
     * Open the new import wizard.
     */
    const handleOpenImport = () => {
        setIsImportOpen(true);
    };

    /**
     * Close the wizard and refresh the dashboard.
     */
    const handleCloseImport = () => {
        setIsImportOpen(false);
        void refreshDashboard();
    };

    const completedImports = importsData.data.filter(
        (item) => item.status === 'completed',
    ).length;

    const processingImports = importsData.data.filter(
        (item) => item.status === 'processing',
    ).length;

    return (
        <AdminLayout>
            <Head title="Game Versions" />

            <div className="py-6">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    {/* -------------------------------------------- */}
                    {/* Header */}
                    {/* -------------------------------------------- */}

                    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-onSurface">
                                Game Version Management
                            </h1>

                            <p className="mt-1 text-onSurface/70">
                                Manage game releases, setup definitions and
                                vehicle blueprints.
                            </p>
                        </div>

                        <Button
                            onClick={handleOpenImport}
                            variant="primary"
                            appearance="solid"
                            size="lg"
                        >
                            <FiUploadCloud className="mr-2" />
                            Import Game Version
                        </Button>
                    </div>

                    {/* -------------------------------------------- */}
                    {/* Current Version */}
                    {/* -------------------------------------------- */}

                    <div className="mb-6 overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer">
                        <div className="bg-linear-to-r from-surfaceContainerHigh to-surfaceContainer p-6">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-primary/10 p-3">
                                    <FiDatabase className="text-xl text-primary" />
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold text-onSurface">
                                        Current Game Version
                                    </h2>

                                    <p className="text-sm text-onSurface/60">
                                        Active game data used by ACR Setups.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-6">
                            {isInitialLoading ? (
                                <div className="space-y-3">
                                    <div className="h-8 w-40 animate-pulse rounded bg-surfaceContainerHigh" />
                                    <div className="h-4 w-56 animate-pulse rounded bg-surfaceContainerHigh" />
                                </div>
                            ) : currentVersion ? (
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <h3 className="text-3xl font-bold text-onSurface">
                                                {currentVersion.name}
                                            </h3>

                                            <span className="rounded-lg bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-500">
                                                Version #{currentVersion.number}
                                            </span>
                                        </div>

                                        <p className="mt-2 flex items-center gap-2 text-sm text-onSurface/50">
                                            <FiCalendar />
                                            Imported{' '}
                                            {formatDate(
                                                currentVersion.releasedAt,
                                            )}
                                        </p>
                                    </div>

                                    <FiCheckCircle className="hidden text-3xl text-green-500 sm:block" />
                                </div>
                            ) : (
                                <div className="flex items-start gap-3">
                                    <FiAlertCircle className="mt-0.5 shrink-0 text-warning" />

                                    <div>
                                        <p className="font-semibold text-onSurface">
                                            No game version imported yet
                                        </p>

                                        <p className="mt-1 text-sm text-onSurface/60">
                                            Upload your first game version to
                                            initialize the catalog.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* -------------------------------------------- */}
                    {/* Statistics */}
                    {/* -------------------------------------------- */}

                    <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
                        {[
                            {
                                title: 'Total Imports',
                                value: importsData.meta.total,
                                icon: FiArchive,
                                color: 'text-primary',
                                background: 'bg-primary/10',
                            },
                            {
                                title: 'Completed Imports',
                                value: completedImports,
                                icon: FiCheckCircle,
                                color: 'text-green-500',
                                background: 'bg-green-500/10',
                            },
                            {
                                title: 'Currently Processing',
                                value: processingImports,
                                icon: FiClock,
                                color: 'text-blue-400',
                                background: 'bg-blue-500/10',
                            },
                        ].map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-5"
                                >
                                    <div className="flex items-center gap-4">
                                        <div
                                            className={`rounded-lg p-3 ${stat.background}`}
                                        >
                                            <Icon
                                                className={`text-xl ${stat.color}`}
                                            />
                                        </div>

                                        <div>
                                            <p className="text-sm text-onSurface/60">
                                                {stat.title}
                                            </p>

                                            <p className="text-2xl font-bold text-onSurface">
                                                {isInitialLoading
                                                    ? '—'
                                                    : stat.value.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* -------------------------------------------- */}
                    {/* Import History */}
                    {/* -------------------------------------------- */}

                    <div className="overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer">
                        <div className="flex flex-col gap-3 border-b border-surfaceContainerHigh p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-onSurface">
                                    Import History
                                </h2>

                                <p className="mt-1 text-sm text-onSurface/60">
                                    Review previous game version import
                                    attempts.
                                </p>
                            </div>

                            <Button
                                onClick={() => void refreshDashboard()}
                                disabled={isRefreshing}
                                variant="secondary"
                                appearance="ghost"
                                size="md"
                            >
                                <FiRefreshCw
                                    className={`mr-2 ${isRefreshing ? 'animate-spin' : ''}`}
                                />
                                Refresh
                            </Button>
                        </div>

                        <div className="divide-y divide-surfaceContainerHigh">
                            {isInitialLoading ? (
                                Array.from({ length: 4 }).map((_, index) => (
                                    <div
                                        key={index}
                                        className="animate-pulse space-y-3 p-6"
                                    >
                                        <div className="h-5 w-48 rounded bg-surfaceContainerHigh" />
                                        <div className="h-4 w-72 rounded bg-surfaceContainerHigh" />
                                    </div>
                                ))
                            ) : importsData.data.length === 0 ? (
                                <div className="flex flex-col items-center px-6 py-14 text-center">
                                    <div className="mb-4 rounded-2xl bg-primary/10 p-4">
                                        <FiDatabase className="text-3xl text-primary" />
                                    </div>

                                    <h3 className="text-lg font-semibold text-onSurface">
                                        No imports yet
                                    </h3>

                                    <p className="mt-2 max-w-md text-sm text-onSurface/60">
                                        Once you upload your first game version,
                                        its import history will appear here.
                                    </p>

                                    <Button
                                        onClick={handleOpenImport}
                                        variant="primary"
                                        appearance="solid"
                                        size="md"
                                        className="mt-5"
                                    >
                                        <FiUploadCloud className="mr-2" />
                                        Import Game Version
                                    </Button>
                                </div>
                            ) : (
                                importsData.data.map((item) => {
                                    const status = STATUS_STYLES[item.status];

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex flex-col gap-4 p-5 transition-colors hover:bg-surfaceContainerHigh/30 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            {/* Import information */}

                                            <div className="flex min-w-0 items-start gap-4">
                                                <div className="rounded-lg bg-primary/10 p-3">
                                                    <FiDatabase className="text-xl text-primary" />
                                                </div>

                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="font-semibold text-onSurface">
                                                            {item.version
                                                                ?.name ??
                                                                item.filename}
                                                        </h3>

                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                                                        >
                                                            {status.label}
                                                        </span>
                                                    </div>

                                                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-onSurface/50">
                                                        {item.version && (
                                                            <span>
                                                                Version #
                                                                {
                                                                    item.version
                                                                        .number
                                                                }
                                                            </span>
                                                        )}

                                                        <span className="truncate">
                                                            {item.filename}
                                                        </span>

                                                        <span>
                                                            {formatFileSize(
                                                                item.file_size,
                                                            )}
                                                        </span>

                                                        <span>
                                                            {formatDate(
                                                                item.created_at,
                                                            )}
                                                        </span>
                                                    </div>

                                                    {item.status ===
                                                        'processing' && (
                                                        <p className="mt-2 flex items-center gap-2 text-xs text-primary">
                                                            <FiRefreshCw className="animate-spin" />
                                                            Processing{' '}
                                                            {item.processing_stage ??
                                                                'import'}
                                                            ...
                                                        </p>
                                                    )}

                                                    {!item.archive_available && (
                                                        <p className="mt-2 flex items-center gap-2 text-xs text-onSurface/40">
                                                            <FiArchive />
                                                            Archive removed
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Actions */}

                                            <div className="flex justify-end">
                                                <Button
                                                    onClick={() =>
                                                        handleShowImport(item)
                                                    }
                                                    variant="secondary"
                                                    appearance="ghost"
                                                    size="md"
                                                >
                                                    <FiEye className="mr-2" />
                                                    View Details
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Pagination */}

                        {!isInitialLoading && importsData.meta.total > 0 && (
                            <div className="border-t border-surfaceContainerHigh p-4">
                                <Pagination
                                    meta={importsData.meta}
                                    links={importsData.links}
                                    onPageChange={handlePageChange}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* -------------------------------------------- */}
            {/* Modals */}
            {/* -------------------------------------------- */}

            <GameVersionImportModal
                isOpen={isImportOpen}
                onClose={handleCloseImport}
                onSuccess={() => {
                    void refreshDashboard();
                }}
            />

            <GameVersionImportDetailsModal
                isOpen={selectedImportId !== null}
                importId={selectedImportId}
                onClose={handleCloseDetails}
                onUpdated={() => {
                    void refreshDashboard();
                }}
            />
        </AdminLayout>
    );
};

export default GameVersionIndex;
