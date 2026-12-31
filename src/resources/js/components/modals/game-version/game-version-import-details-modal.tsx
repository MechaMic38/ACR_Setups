import { useCallback, useEffect, useState } from 'react';

import { DialogPanel, DialogTitle } from '@headlessui/react';
import axios from 'axios';
import {
    FiAlertCircle,
    FiAlertTriangle,
    FiArchive,
    FiClock,
    FiDatabase,
    FiFile,
    FiRefreshCw,
    FiTrash2,
    FiX,
} from 'react-icons/fi';

import {
    ApiResponse,
    type GameVersionImportDetails,
} from '@/types/game-version-import';

import * as apiGameVersionImportRoutes from '@/routes/api/game-version-imports';
import * as apiGameVersionImportArchiveRoutes from '@/routes/api/game-version-imports/archive';

import useAxiosForm from '@/hooks/use-axios-form';

import Button from '@/components/ui/button';

import BaseModal from '../base-modal';

interface GameVersionImportDetailsModalProps {
    isOpen: boolean;
    importId: string | null;
    onClose: () => void;
    onUpdated: () => void;
}

type Operation = 'validation' | 'import' | 'delete' | null;

const getErrorMessages = (error: unknown): string[] => {
    if (!axios.isAxiosError(error)) {
        return ['An unexpected error occurred. Please try again.'];
    }

    const response = error.response?.data as
        | {
              message?: string;
              errors?: Record<string, string[]>;
              data?: {
                  errors?: string[];
              };
          }
        | undefined;

    const messages = [
        ...(response?.data?.errors ?? []),
        ...Object.values(response?.errors ?? {}).flat(),
    ];

    return messages.length > 0
        ? messages
        : [
              response?.message ||
                  'An error occurred while processing the request.',
          ];
};

const formatDate = (date: string | null): string => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleString();
};

const formatFileSize = (bytes: number): string => {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const STATUS_STYLES: Record<string, string> = {
    pending: 'bg-surfaceContainerHigh text-onSurface/70',
    processing: 'bg-primary/10 text-primary',
    validated: 'bg-new/10 text-new',
    completed: 'bg-success/10 text-success',
    failed: 'bg-error/10 text-error',
};

const GameVersionImportDetailsModal = ({
    isOpen,
    importId,
    onClose,
    onUpdated,
}: GameVersionImportDetailsModalProps) => {
    const { get: getImport, isProcessing: isLoadingImport } =
        useAxiosForm<GameVersionImportDetails>([]);
    const { post: postDryRun, isProcessing: isLoadingDryRun } = useAxiosForm<
        ApiResponse<GameVersionImportDetails>
    >([]);
    const { post: postRun, isProcessing: isLoadingRun } = useAxiosForm<
        ApiResponse<GameVersionImportDetails>
    >([]);
    const { delete: deleteArchive, isProcessing: isDeletingArchive } =
        useAxiosForm<ApiResponse<void>>([]);

    const [details, setDetails] = useState<GameVersionImportDetails | null>(
        null,
    );

    const [operation, setOperation] = useState<Operation>(null);

    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

    const [errors, setErrors] = useState<string[]>([]);

    /**
     * Fetch the complete import record.
     */
    const fetchDetails = useCallback(async () => {
        if (!importId) return;

        getImport(apiGameVersionImportRoutes.show.url(importId), {
            onSuccess: (response) => setDetails(response.data),
            onError: (error) => setErrors(getErrorMessages(error)),
        });
    }, [importId]);

    useEffect(() => {
        if (isOpen && importId) {
            setDetails(null);
            setErrors([]);
            setShowDeleteConfirmation(false);

            void fetchDetails();
        }
    }, [isOpen, importId, fetchDetails]);

    useEffect(() => {
        if (!isOpen || details?.status !== 'processing') {
            return;
        }

        const interval = window.setInterval(() => {
            void fetchDetails();
        }, 5000);

        return () => window.clearInterval(interval);
    }, [isOpen, details?.status, fetchDetails]);

    /**
     * Retry archive validation.
     */
    const handleRetryValidation = async () => {
        if (!importId) return;

        setOperation('validation');
        setErrors([]);

        postDryRun(apiGameVersionImportRoutes.dryRun.url(importId), {
            onSuccess: async (res) => {
                await fetchDetails();
                onUpdated();
            },
            onError: async (err) => {
                setErrors(getErrorMessages(err));
                await fetchDetails();
                onUpdated();
            },
            onFinish: () => setOperation(null),
        });
    };

    /**
     * Execute the actual import.
     */
    const handleRunImport = async () => {
        if (!importId) return;

        setOperation('import');
        setErrors([]);

        postRun(apiGameVersionImportRoutes.run.url(importId), {
            onSuccess: async (res) => {
                await fetchDetails();
                onUpdated();
            },
            onError: async (err) => {
                setErrors(getErrorMessages(err));
                await fetchDetails();
                onUpdated();
            },
            onFinish: () => setOperation(null),
        });
    };

    /**
     * Delete the stored ZIP without deleting its import history.
     */
    const handleDeleteArchive = async () => {
        if (!importId || !details) return;

        setOperation('delete');
        setErrors([]);

        deleteArchive(apiGameVersionImportArchiveRoutes.destroy.url(importId), {
            onSuccess: async (res) => {
                setShowDeleteConfirmation(false);
                await fetchDetails();
                onUpdated();
            },
            onError: (err) => setErrors(getErrorMessages(err)),
            onFinish: () => setOperation(null),
        });
    };

    const handleClose = () => {
        if (operation !== null) return;

        onClose();
    };

    const isBusy = operation !== null;

    const canValidate =
        details !== null &&
        details.archiveAvailable &&
        ['pending', 'failed'].includes(details.status);

    const canImport =
        details !== null &&
        details.archiveAvailable &&
        details.status === 'validated';

    const canDeleteArchive =
        details !== null &&
        details.archiveAvailable &&
        ['completed', 'failed'].includes(details.status);

    return (
        <BaseModal isOpen={isOpen} onClose={handleClose}>
            <DialogPanel className="w-full max-w-2xl transform overflow-hidden rounded-xl bg-surfaceContainer shadow-2xl transition-all">
                <div className="flex max-h-[90vh] flex-col">
                    {/* Header */}

                    <div className="flex items-center justify-between bg-linear-to-r from-surfaceContainerHigh to-surfaceContainer p-6">
                        <div className="flex items-center gap-4">
                            <div className="rounded-lg bg-primaryContainer/20 p-3">
                                <FiDatabase className="text-xl text-primary" />
                            </div>

                            <div>
                                <DialogTitle className="text-xl font-bold text-onSurface">
                                    Import Details
                                </DialogTitle>

                                <p className="mt-1 text-xs text-onSurface/50">
                                    Reference: {importId}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isBusy}
                            className="rounded-full p-1 text-onSurface hover:bg-surfaceContainerHigh hover:text-primary disabled:opacity-40"
                        >
                            <FiX size={24} />
                        </button>
                    </div>

                    {/* Content */}

                    <div className="space-y-6 overflow-y-auto p-6">
                        {errors.length > 0 && (
                            <div className="space-y-2 rounded-xl border border-errorContainer bg-errorContainer/10 p-4">
                                <div className="flex items-center gap-2 font-semibold text-onErrorContainer">
                                    <FiAlertCircle />
                                    Operation failed
                                </div>

                                {errors.map((error, index) => (
                                    <p
                                        key={index}
                                        className="text-sm text-onErrorContainer"
                                    >
                                        {error}
                                    </p>
                                ))}
                            </div>
                        )}

                        {isLoadingImport && !details ? (
                            <div className="space-y-4 py-8">
                                <div className="h-6 animate-pulse rounded-lg bg-surfaceContainerHigh" />
                                <div className="h-20 animate-pulse rounded-xl bg-surfaceContainerHigh" />
                                <div className="h-32 animate-pulse rounded-xl bg-surfaceContainerHigh" />
                            </div>
                        ) : details ? (
                            <>
                                {/* Version and Status */}

                                <div>
                                    <div className="mb-3 flex items-center justify-between">
                                        <span className="text-sm font-medium text-onSurface/60">
                                            Import status
                                        </span>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[details.status]}`}
                                        >
                                            {details.status}
                                        </span>
                                    </div>

                                    <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-5">
                                        <div className="flex items-center gap-3">
                                            <FiDatabase className="text-2xl text-primary" />

                                            <div>
                                                <h3 className="text-lg font-bold text-onSurface">
                                                    {details.version?.name ??
                                                        'Version not detected'}
                                                </h3>

                                                <p className="text-sm text-onSurface/60">
                                                    {details.version
                                                        ? `Version #${details.version.number}`
                                                        : 'The archive has not been successfully validated.'}
                                                </p>
                                            </div>
                                        </div>

                                        {details.failedStage && (
                                            <div className="mt-4 flex items-center gap-2 text-sm text-error">
                                                <FiAlertCircle />
                                                Failed during{' '}
                                                {details.failedStage ===
                                                'validation'
                                                    ? 'validation'
                                                    : 'the actual import'}
                                                .
                                            </div>
                                        )}

                                        {details.processingStage && (
                                            <div className="mt-4 flex items-center gap-2 text-sm text-primary">
                                                <FiRefreshCw className="animate-spin" />
                                                Currently processing:{' '}
                                                {details.processingStage}.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Archive */}

                                <div>
                                    <h4 className="mb-3 font-semibold text-onSurface">
                                        Uploaded archive
                                    </h4>

                                    <div className="flex items-center gap-3 rounded-xl border border-surfaceContainerHigh bg-surface p-4">
                                        <div className="rounded-lg bg-primary/10 p-3">
                                            <FiFile className="text-xl text-primary" />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-medium text-onSurface">
                                                {details.filename}
                                            </p>

                                            <p className="mt-1 text-xs text-onSurface/50">
                                                {formatFileSize(
                                                    details.file_size,
                                                )}
                                            </p>
                                        </div>

                                        <span
                                            className={`text-xs font-medium ${
                                                details.archiveAvailable
                                                    ? 'text-success'
                                                    : 'text-onSurface/40'
                                            }`}
                                        >
                                            {details.archiveAvailable
                                                ? 'Available'
                                                : 'Deleted'}
                                        </span>
                                    </div>

                                    {details.archiveDeletedAt && (
                                        <p className="mt-2 text-xs text-onSurface/50">
                                            Deleted on{' '}
                                            {formatDate(
                                                details.archiveDeletedAt,
                                            )}
                                        </p>
                                    )}
                                </div>

                                {/* Timeline */}

                                <div>
                                    <h4 className="mb-3 font-semibold text-onSurface">
                                        Import timeline
                                    </h4>

                                    <div className="space-y-3 rounded-xl border border-surfaceContainerHigh bg-surface p-4">
                                        {[
                                            {
                                                label: 'Uploaded',
                                                date: details.createdAt,
                                            },
                                            {
                                                label: 'Processing started',
                                                date: details.startedAt,
                                            },
                                            {
                                                label: 'Validated',
                                                date: details.validatedAt,
                                            },
                                            {
                                                label:
                                                    details.status ===
                                                    'completed'
                                                        ? 'Import completed'
                                                        : details.status ===
                                                            'failed'
                                                          ? 'Operation failed'
                                                          : 'Last operation ended',
                                                date: details.completedAt,
                                            },
                                        ].map((item) => (
                                            <div
                                                key={item.label}
                                                className="flex items-center justify-between gap-4"
                                            >
                                                <span className="flex items-center gap-2 text-sm text-onSurface/60">
                                                    <FiClock className="shrink-0" />
                                                    {item.label}
                                                </span>

                                                <span className="text-right text-xs text-onSurface/70">
                                                    {formatDate(item.date)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Errors */}

                                {details.errors.length > 0 && (
                                    <div>
                                        <h4 className="mb-3 font-semibold text-onSurface">
                                            Errors
                                        </h4>

                                        <div className="space-y-2">
                                            {details.errors.map(
                                                (error, index) => (
                                                    <div
                                                        key={index}
                                                        className="flex items-start gap-3 rounded-lg border border-errorContainer bg-errorContainer/10 p-3"
                                                    >
                                                        <FiAlertCircle className="mt-0.5 shrink-0 text-error" />

                                                        <p className="text-sm text-onErrorContainer">
                                                            {error}
                                                        </p>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Warnings */}

                                {details.warnings.length > 0 && (
                                    <div>
                                        <h4 className="mb-3 font-semibold text-onSurface">
                                            Warnings
                                        </h4>

                                        <div className="space-y-2">
                                            {details.warnings.map(
                                                (warning, index) => (
                                                    <div
                                                        key={index}
                                                        className="flex items-start gap-3 rounded-lg border border-warning/20 bg-warning/5 p-3"
                                                    >
                                                        <FiAlertTriangle className="mt-0.5 shrink-0 text-warning" />

                                                        <p className="text-sm text-onSurface/80">
                                                            {warning}
                                                        </p>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Statistics */}

                                {Object.keys(details.stats).length > 0 && (
                                    <div>
                                        <h4 className="mb-3 font-semibold text-onSurface">
                                            Import statistics
                                        </h4>

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            {Object.entries(details.stats).map(
                                                ([label, value]) => (
                                                    <div
                                                        key={label}
                                                        className="rounded-xl border border-surfaceContainerHigh bg-surface p-4"
                                                    >
                                                        <p className="text-sm text-onSurface/60">
                                                            {label}
                                                        </p>

                                                        <p className="mt-1 text-xl font-bold text-onSurface">
                                                            {value.toLocaleString()}
                                                        </p>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Archive deletion confirmation */}

                                {showDeleteConfirmation && (
                                    <div className="rounded-xl border border-errorContainer bg-errorContainer/10 p-4">
                                        <p className="font-semibold text-onErrorContainer">
                                            Delete the uploaded archive?
                                        </p>

                                        <p className="mt-2 text-sm text-onErrorContainer/80">
                                            This permanently removes the ZIP
                                            file from storage. The import
                                            history and report will remain
                                            available, but this archive cannot
                                            be used for another validation.
                                        </p>

                                        <div className="mt-4 flex justify-end gap-2">
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                appearance="ghost"
                                                onClick={() =>
                                                    setShowDeleteConfirmation(
                                                        false,
                                                    )
                                                }
                                                disabled={isBusy}
                                            >
                                                Cancel
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="danger"
                                                appearance="solid"
                                                onClick={handleDeleteArchive}
                                                disabled={isBusy}
                                            >
                                                <FiTrash2 className="mr-2" />
                                                Delete Permanently
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            !errors.length && (
                                <p className="py-8 text-center text-sm text-onSurface/60">
                                    Import details could not be loaded.
                                </p>
                            )
                        )}
                    </div>

                    {/* Footer */}

                    <div className="flex flex-wrap justify-between gap-3 border-t border-surfaceContainerHigh p-6">
                        <div>
                            {canDeleteArchive && !showDeleteConfirmation && (
                                <Button
                                    type="button"
                                    variant="danger"
                                    appearance="ghost"
                                    size="md"
                                    onClick={() =>
                                        setShowDeleteConfirmation(true)
                                    }
                                    disabled={isBusy}
                                >
                                    <FiArchive className="mr-2" />
                                    Delete Archive
                                </Button>
                            )}
                        </div>

                        <div className="flex flex-wrap justify-end gap-3">
                            <Button
                                type="button"
                                variant="secondary"
                                appearance="ghost"
                                size="lg"
                                onClick={handleClose}
                                disabled={isBusy}
                            >
                                Close
                            </Button>

                            {canValidate && (
                                <Button
                                    type="button"
                                    variant="primary"
                                    appearance="solid"
                                    size="lg"
                                    onClick={handleRetryValidation}
                                    disabled={isBusy}
                                >
                                    <FiRefreshCw className="mr-2" />
                                    {operation === 'validation'
                                        ? 'Validating...'
                                        : 'Retry Validation'}
                                </Button>
                            )}

                            {canImport && (
                                <Button
                                    type="button"
                                    variant="warning"
                                    appearance="solid"
                                    size="lg"
                                    onClick={handleRunImport}
                                    disabled={isBusy}
                                >
                                    <FiDatabase className="mr-2" />
                                    {operation === 'import'
                                        ? 'Importing...'
                                        : 'Confirm & Import'}
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </DialogPanel>
        </BaseModal>
    );
};

export default GameVersionImportDetailsModal;
