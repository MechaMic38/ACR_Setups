import { Link } from '@inertiajs/react';
import { BsWrenchAdjustable } from 'react-icons/bs';
import { FiChevronRight } from 'react-icons/fi';

import { SetupSummary } from '@/types/setup';

import { SURFACE_CONDITIONS_MAP } from '@/constants';

import * as webSetupRoutes from '@/routes/setups';
import * as webUserSetupRoutes from '@/routes/users/setups';

import LinkButton from '../ui/link-button';

interface SetupCardProps {
    setup: SetupSummary;
    image?: 'vehicle' | 'location';
    hideVehicle?: boolean;
    hideLocation?: boolean;
    primaryAction?: {
        label: string;
        href: string;
        tone?: 'primary' | 'warning';
    };
}

export default function SetupCard({
    setup,
    image = 'vehicle',
    hideVehicle = false,
    hideLocation = false,
    primaryAction,
}: SetupCardProps) {
    return (
        <div className="group flex h-full flex-col overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer transition-all duration-200 hover:border-primary/30 hover:shadow-lg">
            {/* Vehicle Image */}
            <div className="relative h-48 overflow-hidden bg-surfaceContainerHigh">
                <img
                    src={
                        image === 'vehicle'
                            ? setup.vehicle.imgPath
                            : setup.location.imgBgPath
                    }
                    alt={
                        image === 'vehicle'
                            ? setup.vehicle.name
                            : setup.location.name
                    }
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3 flex flex-col gap-3">
                    <span className="inline-flex items-center rounded-full bg-surfaceContainer/90 px-3 py-1 text-xs font-medium text-onSurface backdrop-blur-sm">
                        {
                            SURFACE_CONDITIONS_MAP[
                                setup.surfaceCondition as keyof typeof SURFACE_CONDITIONS_MAP
                            ]?.icon
                        }
                        <span className="ml-1" />
                        {
                            SURFACE_CONDITIONS_MAP[
                                setup.surfaceCondition as keyof typeof SURFACE_CONDITIONS_MAP
                            ]?.text
                        }
                    </span>
                </div>
            </div>

            {/* Setup Details */}
            <div className="flex flex-1 flex-col p-4">
                <div className="mb-4 flex items-center justify-between">
                    <Link
                        href={webUserSetupRoutes.index.url(setup.user.id)}
                        className="flex items-center"
                    >
                        <img
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                                setup.user.username,
                            )}&background=CFBDFE&color=211F24`}
                            alt={setup.user.username}
                            className="mr-3 h-8 w-8 rounded-full border-2 border-surfaceContainerHigh"
                        />
                        <span className="text-sm font-medium text-onSurface">
                            {setup.user.username}
                        </span>
                    </Link>
                    <span className="text-xs text-onSurface/70">
                        {new Date(setup.createdAt).toLocaleDateString()}
                    </span>
                </div>

                {/* Setup Title and Description */}
                <div className="mb-5">
                    <h3 className="line-clamp-2 text-lg leading-snug font-bold text-onSurface">
                        {setup.title}
                    </h3>

                    {setup.description && (
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-onSurface/60">
                            {setup.description}
                        </p>
                    )}
                </div>

                {!hideVehicle && (
                    <div className="mb-4 flex items-center">
                        {/* Manufacturer Logo */}
                        <div className="shrink-0">
                            <img
                                src={setup.vehicle.manufacturer.imgPath}
                                alt={setup.vehicle.manufacturer.name}
                                className="h-12 w-12 object-contain"
                            />
                        </div>
                        {/* Vertical divider */}
                        <div className="mx-3 h-12 w-px border border-tertiaryContainer" />
                        {/* Manufacturer Name and Vehicle Name */}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-onSurface/70">
                                {setup.vehicle.manufacturer.name}
                            </p>
                            <h3 className="truncate text-lg font-bold text-onSurface">
                                {setup.vehicle.name}
                            </h3>
                        </div>
                    </div>
                )}

                {!hideLocation && (
                    <div className="mb-4 flex items-center">
                        {/* Location Logo */}
                        <div className="shrink-0">
                            <img
                                src={setup.location.imgBannerPath}
                                alt={setup.location.name}
                                className="h-12 w-12 object-contain"
                            />
                        </div>
                        {/* Vertical divider */}
                        <div className="mx-3 h-12 w-px border border-tertiaryContainer" />
                        {/* Location Name */}
                        <div className="min-w-0 flex-1">
                            <h3 className="truncate text-lg font-bold text-onSurface">
                                {setup.location.name}
                            </h3>
                        </div>
                    </div>
                )}

                <div className="mt-auto flex flex-col gap-2">
                    {primaryAction && (
                        <LinkButton
                            href={primaryAction.href}
                            className="w-full px-4 py-3"
                            variant={
                                primaryAction.tone === 'warning'
                                    ? 'warning'
                                    : 'primary'
                            }
                            appearance="soft"
                            size="lg"
                        >
                            {primaryAction.tone === 'warning' && (
                                <BsWrenchAdjustable size={17} />
                            )}

                            {primaryAction.label}

                            <FiChevronRight />
                        </LinkButton>
                    )}

                    <LinkButton
                        href={webSetupRoutes.show(setup.id)}
                        className="w-full px-4 py-3"
                        variant="primary"
                        appearance="soft"
                        size="lg"
                    >
                        View Setup Details
                        <FiChevronRight />
                    </LinkButton>
                </div>
            </div>
        </div>
    );
}
