import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';

import { DialogPanel, DialogTitle } from '@headlessui/react';
import axios from 'axios';
import {
    FiAlertCircle,
    FiAlertTriangle,
    FiCheck,
    FiCheckCircle,
    FiClock,
    FiDatabase,
    FiFile,
    FiRefreshCw,
    FiUploadCloud,
    FiX,
} from 'react-icons/fi';

import type {
    ApiResponse,
    GameVersionImport,
    GameVersionImportDetails,
    GameVersionImportReport,
} from '@/types/game-version-import';

import * as apiGameVersionImportRoutes from '@/routes/api/game-version-imports';
import archive from '@/routes/api/game-version-imports/archive';

import useAxiosForm from '@/hooks/use-axios-form';

import Button from '@/components/ui/button';

import BaseModal from '../base-modal';

interface UploadArchiveFormData {
    archive: File | null;
}

interface GameVersionImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (report: GameVersionImportReport) => void;
}

type ImportPhase =
    | 'select'
    | 'uploading'
    | 'validating'
    | 'review'
    | 'confirm'
    | 'importing'
    | 'completed'
    | 'failed';

const MAX_FILE_SIZE = 100 * 1024 * 1024;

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

    if (messages.length > 0) {
        return messages;
    }

    return [
        response?.message ||
            'An error occurred while processing the game version.',
    ];
};

const formatFileSize = (bytes: number): string => {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const GameVersionImportModal = ({
    isOpen,
    onClose,
    onSuccess,
}: GameVersionImportModalProps) => {
    const {
        data: uploadArchiveData,
        setData: setUploadArchiveData,
        post: uploadArchive,
        isProcessing: isUploadingArchive,
    } = useAxiosForm<
        ApiResponse<GameVersionImportReport>,
        UploadArchiveFormData
    >({
        archive: null,
    });

    const { post: postDryRun, isProcessing: isLoadingDryRun } = useAxiosForm<
        ApiResponse<GameVersionImportReport>
    >([]);
    const { post: postRun, isProcessing: isLoadingRun } = useAxiosForm<
        ApiResponse<GameVersionImportReport>
    >([]);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const [phase, setPhase] = useState<ImportPhase>('select');

    // const [file, setFile] = useState<File | null>(null);
    const [importId, setImportId] = useState<string | null>(null);

    const [report, setReport] = useState<GameVersionImportReport | null>(null);

    const [errors, setErrors] = useState<string[]>([]);

    const [uploadProgress, setUploadProgress] = useState(0);
    const [isDragging, setIsDragging] = useState(false);

    const isBusy = ['uploading', 'validating', 'importing'].includes(phase);

    // Reset the wizard whenever the modal opens.
    useEffect(() => {
        if (isOpen) {
            setPhase('select');
            onFileChange(null);
            setImportId(null);
            setReport(null);
            setErrors([]);
            setUploadProgress(0);
            setIsDragging(false);
        }
    }, [isOpen]);

    /**
     * Handles image change.
     * @param file The selected file
     */
    const onFileChange = (file: File | null) => {
        setUploadArchiveData((prev) => ({ ...prev, archive: file }));
    };

    /**
     * Select and validate an archive.
     */
    const selectFile = (selectedFile?: File) => {
        setErrors([]);

        if (!selectedFile) {
            return;
        }

        if (!selectedFile.name.toLowerCase().endsWith('.zip')) {
            onFileChange(null);
            setErrors(['Please select a ZIP archive.']);
            return;
        }

        if (selectedFile.size > MAX_FILE_SIZE) {
            onFileChange(null);
            setErrors([
                `The archive exceeds the maximum size of ${formatFileSize(MAX_FILE_SIZE)}.`,
            ]);
            return;
        }

        onFileChange(selectedFile);
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        selectFile(event.target.files?.[0]);
    };

    /**
     * Handle drag and drop.
     */
    const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);

        selectFile(event.dataTransfer.files?.[0]);
    };

    /**
     * Upload the archive and automatically start its dry-run.
     */
    const handleUpload = async () => {
        if (!uploadArchiveData.archive) {
            return;
        }

        setErrors([]);
        setUploadProgress(0);

        // 1. Upload archive.
        setPhase('uploading');

        const uploadResponse = await uploadArchive(
            apiGameVersionImportRoutes.store.url(),
            {
                onUploadProgress: (event) => {
                    if (event.total) {
                        setUploadProgress(
                            Math.round((event.loaded / event.total) * 100),
                        );
                    }
                },
                onError: (err) => {
                    setErrors(getErrorMessages(err));
                    setPhase('failed');
                },
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            },
        );

        if (!uploadResponse) return;

        const uploadedImport = uploadResponse.data.data;
        setImportId(uploadedImport.id);

        // 2. Run dry-run.
        setPhase('validating');

        postDryRun(apiGameVersionImportRoutes.dryRun.url(uploadedImport.id), {
            onSuccess: (res) => {
                setReport(res.data.data);
                setPhase('review');
            },
            onError: (err) => {
                setErrors(getErrorMessages(err));
                setPhase('failed');
            },
        });
    };

    /**
     * Execute the actual game version import.
     */
    const handleConfirmImport = async () => {
        if (!importId) {
            return;
        }

        setErrors([]);
        setPhase('importing');

        postRun(apiGameVersionImportRoutes.run.url(importId), {
            onSuccess: (res) => {
                const result = res.data.data;

                setReport(result);
                setPhase('completed');

                onSuccess(result);
            },
            onError: (err) => {
                setErrors(getErrorMessages(err));
                setPhase('failed');
            },
        });
    };

    /**
     * Reset the wizard and start again.
     */
    const handleReset = () => {
        setPhase('select');
        onFileChange(null);
        setImportId(null);
        setReport(null);
        setErrors([]);
        setUploadProgress(0);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    /**
     * Prevent closing the modal while an operation is running.
     */
    const handleClose = () => {
        if (isBusy) {
            return;
        }

        onClose();
    };

    return (
        <BaseModal isOpen={isOpen} onClose={handleClose}>
            <DialogPanel className="w-full max-w-3xl transform overflow-hidden rounded-xl bg-surfaceContainer shadow-2xl transition-all">
                <div className="flex max-h-[90vh] flex-col">
                    {/* ------------------------------------------------ */}
                    {/* Header */}
                    {/* ------------------------------------------------ */}

                    <div className="flex items-center justify-between bg-linear-to-r from-surfaceContainerHigh to-surfaceContainer p-6">
                        <div className="flex items-center">
                            <div className="mr-4 rounded-lg bg-primaryContainer/20 p-3">
                                <FiDatabase className="text-xl text-primary" />
                            </div>

                            <div>
                                <DialogTitle className="text-2xl font-bold text-onSurface">
                                    Import Game Version
                                </DialogTitle>

                                <p className="mt-1 text-sm text-onSurface/70">
                                    Upload, validate and publish a new game
                                    version.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isBusy}
                            className="rounded-full p-1 text-onSurface transition-colors duration-200 hover:bg-surfaceContainerHigh hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <FiX size={24} />
                        </button>
                    </div>

                    {/* ------------------------------------------------ */}
                    {/* Step Indicator */}
                    {/* ------------------------------------------------ */}

                    <div className="border-b border-surfaceContainerHigh px-6 py-4">
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { label: 'Upload', icon: FiUploadCloud },
                                { label: 'Review', icon: FiCheckCircle },
                                { label: 'Import', icon: FiDatabase },
                            ].map((step, index) => {
                                const active =
                                    index === 0
                                        ? [
                                              'select',
                                              'uploading',
                                              'validating',
                                          ].includes(phase)
                                        : index === 1
                                          ? ['review', 'confirm'].includes(
                                                phase,
                                            )
                                          : ['importing', 'completed'].includes(
                                                phase,
                                            );

                                const completed =
                                    (index === 0 &&
                                        [
                                            'validating',
                                            'review',
                                            'confirm',
                                            'importing',
                                            'completed',
                                        ].includes(phase)) ||
                                    (index === 1 &&
                                        [
                                            'confirm',
                                            'importing',
                                            'completed',
                                        ].includes(phase)) ||
                                    (index === 2 && phase === 'completed');

                                const Icon = step.icon;

                                return (
                                    <div
                                        key={step.label}
                                        className={`flex items-center justify-center gap-2 rounded-lg px-2 py-3 text-sm transition-colors ${
                                            completed
                                                ? 'bg-primary/10 text-primary'
                                                : active
                                                  ? 'bg-surfaceContainerHigh text-onSurface'
                                                  : 'text-onSurface/40'
                                        }`}
                                    >
                                        {completed ? (
                                            <FiCheckCircle />
                                        ) : (
                                            <Icon />
                                        )}

                                        <span className="font-medium">
                                            {step.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* ------------------------------------------------ */}
                    {/* Content */}
                    {/* ------------------------------------------------ */}

                    <div className="overflow-y-auto p-6">
                        {/* Error Messages */}

                        {errors.length > 0 && (
                            <div className="mb-6 space-y-2 rounded-xl border border-errorContainer bg-errorContainer/10 p-4">
                                <div className="flex items-center gap-2 font-semibold text-onErrorContainer">
                                    <FiAlertCircle />
                                    Something went wrong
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

                        {/* -------------------------------------------- */}
                        {/* Select Archive */}
                        {/* -------------------------------------------- */}

                        {phase === 'select' && (
                            <div className="space-y-5">
                                <div>
                                    <h3 className="text-lg font-semibold text-onSurface">
                                        Upload game assets
                                    </h3>

                                    <p className="mt-1 text-sm text-onSurface/60">
                                        Select the ZIP archive containing the
                                        JSON definitions and catalog images for
                                        the new game version.
                                    </p>
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".zip,application/zip"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />

                                <div
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-all ${
                                        isDragging
                                            ? 'border-primary bg-primary/10'
                                            : 'border-surfaceContainerHigh bg-surface hover:border-primary/50 hover:bg-surfaceContainerHigh/30'
                                    }`}
                                >
                                    <div className="mb-4 rounded-2xl bg-primary/10 p-4">
                                        <FiUploadCloud className="text-3xl text-primary" />
                                    </div>

                                    <p className="font-semibold text-onSurface">
                                        Drop your ZIP archive here
                                    </p>

                                    <p className="mt-2 text-sm text-onSurface/60">
                                        or click to browse your files
                                    </p>

                                    <p className="mt-4 text-xs text-onSurface/40">
                                        ZIP archives only · Maximum size: 100 MB
                                    </p>
                                </div>

                                {uploadArchiveData.archive && (
                                    <div className="flex items-center gap-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
                                        <div className="rounded-lg bg-primary/10 p-3">
                                            <FiFile className="text-xl text-primary" />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-medium text-onSurface">
                                                {uploadArchiveData.archive.name}
                                            </p>

                                            <p className="mt-1 text-xs text-onSurface/60">
                                                {formatFileSize(
                                                    uploadArchiveData.archive
                                                        .size,
                                                )}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                onFileChange(null);
                                                if (fileInputRef.current) {
                                                    fileInputRef.current.value =
                                                        '';
                                                }
                                            }}
                                            className="rounded-lg p-2 text-onSurface/50 hover:bg-surfaceContainerHigh hover:text-error"
                                        >
                                            <FiX />
                                        </button>
                                    </div>
                                )}

                                <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4">
                                    <div className="flex items-start gap-3">
                                        <FiAlertCircle className="mt-0.5 shrink-0 text-primary" />

                                        <div>
                                            <p className="text-sm font-medium text-onSurface">
                                                How the import works
                                            </p>

                                            <p className="mt-1 text-sm text-onSurface/60">
                                                The archive will first be
                                                validated using a dry-run. No
                                                game-version data will be
                                                committed until you review the
                                                results and explicitly confirm
                                                the import.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* -------------------------------------------- */}
                        {/* Uploading / Validating */}
                        {/* -------------------------------------------- */}

                        {(phase === 'uploading' || phase === 'validating') && (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="mb-6 rounded-2xl bg-primary/10 p-5">
                                    {phase === 'uploading' ? (
                                        <FiUploadCloud className="animate-pulse text-4xl text-primary" />
                                    ) : (
                                        <FiRefreshCw className="animate-spin text-4xl text-primary" />
                                    )}
                                </div>

                                <h3 className="text-xl font-semibold text-onSurface">
                                    {phase === 'uploading'
                                        ? 'Uploading archive'
                                        : 'Validating game version'}
                                </h3>

                                <p className="mt-2 max-w-md text-sm text-onSurface/60">
                                    {phase === 'uploading'
                                        ? 'Transferring the ZIP archive to storage...'
                                        : 'Extracting assets, checking definitions and calculating the expected changes. This may take a little while.'}
                                </p>

                                {phase === 'uploading' && (
                                    <div className="mt-6 w-full max-w-sm">
                                        <div className="mb-2 flex justify-between text-xs text-onSurface/60">
                                            <span>Upload progress</span>
                                            <span>{uploadProgress}%</span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-surfaceContainerHigh">
                                            <div
                                                className="h-full rounded-full bg-primary transition-all duration-200"
                                                style={{
                                                    width: `${uploadProgress}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {phase === 'validating' && (
                                    <p className="mt-6 flex items-center gap-2 text-xs text-onSurface/40">
                                        <FiClock />
                                        Please keep this window open.
                                    </p>
                                )}
                            </div>
                        )}

                        {/* -------------------------------------------- */}
                        {/* Review */}
                        {/* -------------------------------------------- */}

                        {phase === 'review' && report && (
                            <div className="space-y-6">
                                <div>
                                    <div className="mb-3 flex items-center gap-2 text-sm font-medium text-green-500">
                                        <FiCheckCircle />
                                        Dry-run completed successfully
                                    </div>

                                    <h3 className="text-xl font-semibold text-onSurface">
                                        Review the import
                                    </h3>

                                    <p className="mt-1 text-sm text-onSurface/60">
                                        The archive is valid. Review the
                                        detected version and expected changes
                                        before proceeding.
                                    </p>
                                </div>

                                {/* Version Details */}

                                <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
                                    <div className="text-sm text-onSurface/60">
                                        Detected game version
                                    </div>

                                    <div className="mt-1 flex flex-wrap items-baseline gap-3">
                                        <h4 className="text-2xl font-bold text-onSurface">
                                            {report.version.name}
                                        </h4>

                                        <span className="rounded-lg bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                                            Version #{report.version.number}
                                        </span>
                                    </div>

                                    {report.validatedAt && (
                                        <p className="mt-3 text-xs text-onSurface/50">
                                            Validated on{' '}
                                            {new Date(
                                                report.validatedAt,
                                            ).toLocaleString()}
                                        </p>
                                    )}
                                </div>

                                {/* Statistics */}

                                <div>
                                    <h4 className="mb-3 font-semibold text-onSurface">
                                        Expected changes
                                    </h4>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {Object.entries(report.stats).map(
                                            ([label, value]) => (
                                                <div
                                                    key={label}
                                                    className="rounded-xl border border-surfaceContainerHigh bg-surface p-4"
                                                >
                                                    <p className="text-sm text-onSurface/60">
                                                        {label}
                                                    </p>

                                                    <p className="mt-1 text-2xl font-bold text-onSurface">
                                                        {value.toLocaleString()}
                                                    </p>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>

                                {/* Warnings */}

                                <div>
                                    <h4 className="mb-3 font-semibold text-onSurface">
                                        Validation warnings
                                    </h4>

                                    {report.warnings.length === 0 ? (
                                        <div className="flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/5 p-4 text-sm text-onSurface">
                                            <FiCheckCircle className="shrink-0 text-green-500" />
                                            No warnings were reported.
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {report.warnings.map(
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
                                    )}
                                </div>
                            </div>
                        )}

                        {/* -------------------------------------------- */}
                        {/* Confirmation */}
                        {/* -------------------------------------------- */}

                        {phase === 'confirm' && report && (
                            <div className="space-y-5">
                                <div className="flex flex-col items-center py-4 text-center">
                                    <div className="mb-4 rounded-2xl bg-warning/10 p-5">
                                        <FiAlertTriangle className="text-4xl text-warning" />
                                    </div>

                                    <h3 className="text-xl font-bold text-onSurface">
                                        Confirm game version import
                                    </h3>

                                    <p className="mt-2 max-w-md text-sm text-onSurface/60">
                                        You're about to import{' '}
                                        <strong className="text-onSurface">
                                            {report.version.name}
                                        </strong>{' '}
                                        as game version #{report.version.number}
                                        .
                                    </p>
                                </div>

                                <div className="rounded-xl border border-warning/30 bg-warning/5 p-5">
                                    <p className="font-semibold text-onSurface">
                                        What happens next?
                                    </p>

                                    <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-onSurface/70">
                                        <li>
                                            New game-version data and its setup
                                            definition will be created.
                                        </li>
                                        <li>
                                            Vehicle blueprints and presets will
                                            be updated.
                                        </li>
                                        <li>
                                            Existing setups will be checked for
                                            compatibility and migrated where
                                            possible.
                                        </li>
                                        <li>
                                            The new game version will become the
                                            current version.
                                        </li>
                                    </ul>
                                </div>

                                <p className="text-center text-xs text-onSurface/50">
                                    Make sure you've reviewed all validation
                                    warnings and statistics before proceeding.
                                </p>
                            </div>
                        )}

                        {/* -------------------------------------------- */}
                        {/* Importing */}
                        {/* -------------------------------------------- */}

                        {phase === 'importing' && (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="mb-6 rounded-2xl bg-primary/10 p-5">
                                    <FiDatabase className="animate-pulse text-4xl text-primary" />
                                </div>

                                <h3 className="text-xl font-semibold text-onSurface">
                                    Importing game version
                                </h3>

                                <p className="mt-2 max-w-md text-sm text-onSurface/60">
                                    Applying the validated game data, updating
                                    blueprints and checking existing setups.
                                    Please keep this window open.
                                </p>
                            </div>
                        )}

                        {/* -------------------------------------------- */}
                        {/* Completed */}
                        {/* -------------------------------------------- */}

                        {phase === 'completed' && report && (
                            <div className="space-y-6">
                                <div className="flex flex-col items-center py-4 text-center">
                                    <div className="mb-4 rounded-2xl bg-green-500/10 p-5">
                                        <FiCheckCircle className="text-5xl text-green-500" />
                                    </div>

                                    <h3 className="text-2xl font-bold text-onSurface">
                                        Import completed!
                                    </h3>

                                    <p className="mt-2 text-sm text-onSurface/60">
                                        Game version{' '}
                                        <strong className="text-onSurface">
                                            {report.version.name}
                                        </strong>{' '}
                                        is now the current version.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="mb-3 font-semibold text-onSurface">
                                        Import results
                                    </h4>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {Object.entries(report.stats).map(
                                            ([label, value]) => (
                                                <div
                                                    key={label}
                                                    className="rounded-xl border border-surfaceContainerHigh bg-surface p-4"
                                                >
                                                    <p className="text-sm text-onSurface/60">
                                                        {label}
                                                    </p>

                                                    <p className="mt-1 text-2xl font-bold text-onSurface">
                                                        {value.toLocaleString()}
                                                    </p>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* -------------------------------------------- */}
                        {/* Failed */}
                        {/* -------------------------------------------- */}

                        {phase === 'failed' && (
                            <div className="flex flex-col items-center py-8 text-center">
                                <div className="mb-4 rounded-2xl bg-errorContainer/20 p-5">
                                    <FiAlertCircle className="text-4xl text-error" />
                                </div>

                                <h3 className="text-xl font-semibold text-onSurface">
                                    Import operation failed
                                </h3>

                                <p className="mt-2 max-w-md text-sm text-onSurface/60">
                                    No successful completion was reported.
                                    Review the errors above before attempting
                                    another upload.
                                </p>

                                {importId && (
                                    <p className="mt-4 text-xs text-onSurface/40">
                                        Import reference: {importId}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* ------------------------------------------------ */}
                    {/* Footer */}
                    {/* ------------------------------------------------ */}

                    <div className="flex flex-wrap justify-end gap-3 border-t border-surfaceContainerHigh p-6">
                        {!isBusy && phase !== 'completed' && (
                            <Button
                                type="button"
                                onClick={handleClose}
                                variant="secondary"
                                appearance="ghost"
                                size="lg"
                            >
                                Cancel
                            </Button>
                        )}

                        {phase === 'select' && (
                            <Button
                                type="button"
                                onClick={handleUpload}
                                disabled={!uploadArchiveData.archive}
                                variant="primary"
                                appearance="solid"
                                size="lg"
                            >
                                <FiUploadCloud className="mr-2" />
                                Upload & Validate
                            </Button>
                        )}

                        {phase === 'review' && (
                            <Button
                                type="button"
                                onClick={() => setPhase('confirm')}
                                variant="primary"
                                appearance="solid"
                                size="lg"
                            >
                                Continue to Import
                            </Button>
                        )}

                        {phase === 'confirm' && (
                            <>
                                <Button
                                    type="button"
                                    onClick={() => setPhase('review')}
                                    variant="secondary"
                                    appearance="ghost"
                                    size="lg"
                                >
                                    Back to Review
                                </Button>

                                <Button
                                    type="button"
                                    onClick={handleConfirmImport}
                                    variant="warning"
                                    appearance="solid"
                                    size="lg"
                                >
                                    <FiDatabase className="mr-2" />
                                    Confirm & Import
                                </Button>
                            </>
                        )}

                        {phase === 'failed' && (
                            <Button
                                type="button"
                                onClick={handleReset}
                                variant="primary"
                                appearance="solid"
                                size="lg"
                            >
                                <FiRefreshCw className="mr-2" />
                                Start Over
                            </Button>
                        )}

                        {phase === 'completed' && (
                            <Button
                                type="button"
                                onClick={handleClose}
                                variant="primary"
                                appearance="solid"
                                size="lg"
                            >
                                <FiCheck className="mr-2" />
                                Done
                            </Button>
                        )}
                    </div>
                </div>
            </DialogPanel>
        </BaseModal>
    );
};

export default GameVersionImportModal;
