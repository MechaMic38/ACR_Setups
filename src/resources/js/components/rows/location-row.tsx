import { FiEye } from 'react-icons/fi';

import { Location } from '@/types/catalog';

import { SURFACE_TYPES_MAP } from '@/constants';

import Button from '../ui/button';

interface LocationRowProps {
    location: Location;
    onShowLocation: (location: Location) => void;
}

export default function LocationRow({
    location,
    onShowLocation,
}: LocationRowProps) {
    return (
        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-200 hover:border-primary/30">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <img
                        className="h-16 w-24 rounded-lg bg-surfaceContainerHigh object-contain"
                        src={location.imgBannerPath}
                        alt={location.name}
                    />
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-onSurface">
                            {location.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm text-onSurface/70">
                            {location.description}
                        </p>
                        <div className="mt-2 flex items-center">
                            <span className="inline-flex items-center rounded-full bg-surfaceContainerHigh px-2 py-1 text-xs text-onSurface">
                                {SURFACE_TYPES_MAP[
                                    location.surfaceType as keyof typeof SURFACE_TYPES_MAP
                                ]?.text || location.surfaceType}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <Button
                        onClick={() => onShowLocation(location)}
                        className="bg-surfaceContainer p-2"
                        title="View details"
                        variant="secondary"
                        appearance="surfaceUnlit"
                        size="lg"
                    >
                        <FiEye />
                    </Button>
                </div>
            </div>
        </div>
    );
}
