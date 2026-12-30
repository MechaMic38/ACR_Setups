import { Link } from '@inertiajs/react';
import { FiChevronRight } from 'react-icons/fi';

import { Location } from '@/types/catalog';

import { SURFACE_TYPES_MAP } from '@/constants';

import * as webLocationRoutes from '@/routes/locations';

import LinkButton from '../ui/link-button';

interface LocationSetupCardProps {
    location: Location;
}

export default function LocationSetupCard({
    location,
}: LocationSetupCardProps) {
    return (
        <div className="group overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer transition-all duration-200 hover:border-primary/30 hover:shadow-lg">
            {/* Banner Image */}
            <div className="relative h-48 overflow-hidden">
                <img
                    src={location.imgBgPath}
                    alt={location.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute bottom-4 left-4">
                    <img
                        src={location.imgBannerPath}
                        alt={location.name}
                        className="h-16 object-contain"
                    />
                </div>
                <div className="absolute top-4 right-4">
                    <span className="inline-flex items-center rounded-full bg-surfaceContainer/90 px-3 py-1 text-xs font-medium text-onSurface backdrop-blur-sm">
                        {
                            SURFACE_TYPES_MAP[
                                location.surfaceType as keyof typeof SURFACE_TYPES_MAP
                            ]?.icon
                        }
                        <span className="ml-1" />
                        {SURFACE_TYPES_MAP[
                            location.surfaceType as keyof typeof SURFACE_TYPES_MAP
                        ]?.text || location.surfaceType}
                    </span>
                </div>
            </div>

            {/* Location Details */}
            <div className="p-6">
                <h3 className="mb-3 line-clamp-1 text-xl font-bold text-onSurface">
                    {location.name}
                </h3>
                <p className="mb-4 line-clamp-3 text-onSurface/70">
                    {location.description}
                </p>
                <LinkButton
                    href={webLocationRoutes.show(location.id)}
                    className="w-full px-4 py-3"
                    variant="primary"
                    appearance="soft"
                    size="lg"
                >
                    View Setups
                    <FiChevronRight />
                </LinkButton>
            </div>
        </div>
    );
}
