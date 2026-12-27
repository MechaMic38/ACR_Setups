import { useState } from 'react';

import { Link } from '@inertiajs/react';
import { BsWrenchAdjustable } from 'react-icons/bs';
import {
    FiArrowUpRight,
    FiCalendar,
    FiChevronLeft,
    FiEdit2,
    FiMapPin,
    FiPlusCircle,
    FiRefreshCw,
    FiSave,
    FiTag,
    FiTrash2,
    FiUser,
} from 'react-icons/fi';

import { Location, Vehicle } from '@/types';

import { SURFACE_CONDITIONS_MAP } from '@/constants';

import SetupDescriptionModal from '@/components/modals/setup/setup-description-modal';

import Button from '../button';
import LinkButton from '../link-button';

const eyebrowConfig = {
    create: {
        label: 'Create New Setup',
        icon: FiPlusCircle,
        className: 'border-primary/20 bg-primary/10 text-primary',
    },
    edit: {
        label: 'Editing Setup',
        icon: FiEdit2,
        className: 'border-blue-400/20 bg-blue-400/10 text-blue-300',
    },
    revision: {
        label: 'Revising Setup',
        icon: FiRefreshCw,
        className: 'border-warning/20 bg-warning/10 text-warning',
    },
    view: {
        label: 'Rally Setup',
        icon: BsWrenchAdjustable,
        className: 'border-primary/20 bg-primary/10 text-primary',
    },
} as const;

export interface SetupMetadata {
    author?: string;
    createdAt?: string;
    gameVersion?: string;
}

export interface SetupHeroProps {
    location: Location | null;
    vehicle: Vehicle | null;
    surfaceCondition: string;
    needsRevision: boolean;
    mode: 'create' | 'view' | 'edit' | 'revision';
    title: string;
    description?: string;
    readOnly: boolean;
    backHref?: string;
    backLabel?: string;
    metadata?: SetupMetadata;
    permissions?: { update: boolean; delete: boolean };
    userHref?: string;
    editHref?: string;
    reviseHref?: string;
    isLoading?: boolean;
    isSaving?: boolean;
    isDeleting?: boolean;
    onReset?: () => void;
    onSave?: () => void;
    onDelete?: () => void;
    onEditDetails?: () => void;
}

export default function SetupHero({
    location,
    vehicle,
    surfaceCondition,
    needsRevision = false,
    mode,
    title,
    description,
    readOnly,
    backHref,
    backLabel,
    metadata,
    permissions,
    userHref,
    editHref,
    reviseHref,
    isLoading,
    isSaving,
    isDeleting,
    onReset,
    onSave,
    onDelete,
    onEditDetails,
}: SetupHeroProps) {
    const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);

    function formatCreatedAt(value?: string): string | undefined {
        if (!value) return undefined;

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return value;

        return new Intl.DateTimeFormat(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(date);
    }

    const eyebrow = eyebrowConfig[mode];
    const EyebrowIcon = eyebrow.icon;

    const vehicleName = vehicle
        ? [vehicle.manufacturer?.name, vehicle.name].filter(Boolean).join(' ')
        : undefined;

    const formattedCreatedAt = formatCreatedAt(metadata?.createdAt);

    return (
        <>
            <header className="relative isolate overflow-hidden border-b border-surfaceContainerHigh bg-surfaceContainer">
                {/* Background Image */}
                {location?.imgBgPath && (
                    <img
                        src={location.imgBgPath}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover opacity-40"
                    />
                )}

                {/* Background Overlays */}
                <div className="absolute inset-0 bg-black/25" />

                <div className="absolute inset-0 bg-linear-to-r from-surfaceContainer/80 via-surfaceContainer/50 to-surfaceContainer/20" />

                <div className="absolute inset-0 bg-linear-to-t from-surfaceContainer via-transparent to-surfaceContainer/20" />

                {/* Ambient Effects */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="ambient-drift absolute -top-56 left-[15%] h-[500px] w-[700px] rounded-full bg-primary/15 blur-[120px]" />

                    <div className="ambient-drift-reverse absolute top-0 -right-40 h-[450px] w-[450px] rounded-full bg-secondary/15 blur-[120px]" />

                    <div className="welcome-grid absolute inset-0" />
                </div>

                {/* Content */}
                <div className="relative mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
                    {/* Top Bar: Navigation and Actions */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        {/* Back Navigation */}
                        <div className="min-h-6">
                            {backHref && (
                                <Link
                                    href={backHref}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-surfaceContainer/60 px-3 py-1.5 text-xs font-medium text-onSurface/70 backdrop-blur-sm transition-colors hover:border-primary/30 hover:text-primary"
                                >
                                    <FiChevronLeft className="h-3.5 w-3.5" />
                                    {backLabel}
                                </Link>
                            )}
                        </div>

                        {/* Actions */}
                        {readOnly ? (
                            permissions?.update || permissions?.delete ? (
                                <div className="flex flex-wrap items-center gap-2">
                                    {permissions?.update &&
                                        editHref &&
                                        !needsRevision && (
                                            <LinkButton
                                                href={editHref}
                                                variant="primary"
                                                appearance="surfaceLit"
                                                size="md"
                                            >
                                                <FiEdit2 className="h-4 w-4" />
                                                Edit Setup
                                            </LinkButton>
                                        )}

                                    {permissions?.update &&
                                        reviseHref &&
                                        needsRevision && (
                                            <LinkButton
                                                href={reviseHref}
                                                variant="warning"
                                                appearance="surfaceLit"
                                                size="md"
                                            >
                                                <BsWrenchAdjustable className="h-4 w-4" />
                                                Revise Setup
                                            </LinkButton>
                                        )}

                                    {permissions?.delete && (
                                        <Button
                                            type="button"
                                            onClick={onDelete}
                                            disabled={!onDelete || isDeleting}
                                            variant="danger"
                                            appearance="surfaceLit"
                                            size="md"
                                        >
                                            <FiTrash2 className="h-4 w-4" />
                                            {isDeleting
                                                ? 'Deleting...'
                                                : 'Delete Setup'}
                                        </Button>
                                    )}
                                </div>
                            ) : null
                        ) : (
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    onClick={onReset}
                                    disabled={isSaving || isLoading}
                                    variant="secondary"
                                    appearance="surfaceLit"
                                    size="md"
                                >
                                    <FiRefreshCw className="h-4 w-4" />
                                    {mode === 'edit' || mode === 'revision'
                                        ? 'Discard Changes'
                                        : 'Reset All'}
                                </Button>

                                <Button
                                    type="button"
                                    onClick={onSave}
                                    disabled={isLoading || isSaving}
                                    variant="primary"
                                    appearance="solid"
                                    size="md"
                                >
                                    <FiSave className="h-4 w-4" />
                                    {isSaving
                                        ? 'Saving...'
                                        : mode === 'revision'
                                          ? 'Apply Revision'
                                          : mode === 'edit'
                                            ? 'Save Changes'
                                            : 'Save Setup'}
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Main Setup Information */}
                    <div className="mt-7 grid grid-cols-1 items-end gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
                        {/* Setup Details */}
                        <div className="min-w-0">
                            {/* Eyebrow */}
                            <div
                                className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tracking-widest uppercase backdrop-blur-md ${eyebrow.className}`}
                            >
                                <EyebrowIcon className="h-3.5 w-3.5" />
                                {eyebrow.label}
                            </div>

                            {/* Title and Details Action */}
                            <h1 className="text-3xl leading-tight font-black tracking-tight break-words text-onSurface sm:text-4xl lg:text-5xl">
                                {title}

                                {onEditDetails && (
                                    <>
                                        {' '}
                                        <Button
                                            type="button"
                                            variant="primary"
                                            appearance="surfaceLit"
                                            onClick={onEditDetails}
                                            aria-label="Edit setup title and description"
                                            title="Edit setup title and description"
                                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-surfaceContainer/70 p-0 align-middle text-onSurface/70 shadow-sm backdrop-blur-md transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-10 sm:w-10"
                                        >
                                            <FiEdit2 />
                                        </Button>
                                    </>
                                )}
                            </h1>

                            {/* Description Preview */}
                            {description?.trim() && (
                                <div className="mt-4 max-w-3xl">
                                    <p className="line-clamp-2 text-sm leading-relaxed whitespace-pre-line text-onSurface/70 sm:text-base">
                                        {description}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setIsDescriptionOpen(true)
                                        }
                                        className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                    >
                                        Read full description
                                        <FiArrowUpRight className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            )}

                            {/* Metadata */}
                            <div className="mt-6 flex flex-wrap items-center gap-2">
                                {/* Location */}
                                {location && (
                                    <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-surfaceContainer/75 px-3 py-2 text-xs font-medium text-onSurface backdrop-blur-md">
                                        <FiMapPin className="text-primary" />
                                        {location.name}
                                    </div>
                                )}

                                {/* Surface Condition */}
                                <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-surfaceContainer/75 px-3 py-2 text-xs font-medium text-onSurface backdrop-blur-md">
                                    {
                                        SURFACE_CONDITIONS_MAP[surfaceCondition]
                                            ?.icon
                                    }
                                    <span className="capitalize">
                                        {SURFACE_CONDITIONS_MAP[
                                            surfaceCondition
                                        ]?.text || surfaceCondition}
                                    </span>
                                </div>

                                {/* Game Version */}
                                {metadata?.gameVersion && (
                                    <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-surfaceContainer/75 px-3 py-2 text-xs font-medium text-onSurface backdrop-blur-md">
                                        <FiTag className="text-tertiary" />
                                        {metadata.gameVersion}
                                    </div>
                                )}

                                {/* Author */}
                                {metadata?.author && (
                                    <Link
                                        href={userHref}
                                        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-surfaceContainer/75 px-3 py-2 text-xs font-medium text-onSurface backdrop-blur-md"
                                    >
                                        <FiUser className="text-primary" />
                                        {metadata.author}
                                    </Link>
                                )}

                                {/* Creation Date */}
                                {formattedCreatedAt && (
                                    <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-surfaceContainer/75 px-3 py-2 text-xs font-medium text-onSurface backdrop-blur-md">
                                        <FiCalendar className="text-secondary" />
                                        <time dateTime={metadata?.createdAt}>
                                            {formattedCreatedAt}
                                        </time>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Vehicle Image */}
                        {vehicle?.imgPath && (
                            <div className="relative ml-auto w-full max-w-[360px] lg:max-w-none">
                                {/* Image Glow */}
                                <div className="ambient-pulse pointer-events-none absolute -inset-5 rounded-3xl bg-primary/15 blur-2xl" />

                                {/* Image Container */}
                                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-surfaceContainer/70 p-1.5 shadow-2xl backdrop-blur-md">
                                    <div className="relative h-36 overflow-hidden rounded-xl sm:h-40">
                                        <img
                                            src={vehicle.imgPath}
                                            alt=""
                                            className="h-full w-full object-cover"
                                        />

                                        {/* Image Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                                        {/* Vehicle Label */}
                                        <div className="absolute right-4 bottom-3 left-4">
                                            <p className="text-[10px] font-bold tracking-[0.2em] text-white/60 uppercase">
                                                Selected Vehicle
                                            </p>

                                            <p className="mt-1 truncate text-sm font-bold text-white">
                                                {vehicleName}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Full Description Modal */}
            <SetupDescriptionModal
                title={title}
                description={description}
                isOpen={isDescriptionOpen}
                onClose={() => setIsDescriptionOpen(false)}
            />
        </>
    );
}
