import React from 'react';

import { FiCheck } from 'react-icons/fi';

import { Location } from '@/types/catalog';

import { SURFACE_TYPES_MAP } from '@/constants';

interface LocationCardProps {
    location: Location;
    mode?: 'display' | 'selection';
    selected?: boolean;
    onSelect?: (location: Location) => void;
    className?: string;
}

export default function LocationCard({
    location,
    mode = 'display',
    selected = false,
    onSelect,
    className = '',
}: LocationCardProps) {
    const onClick = () => {
        if (mode === 'selection' && onSelect) {
            onSelect(location);
        }
    };

    const baseClasses =
        'cursor-pointer bg-surfaceContainer rounded-xl border border-surfaceContainerHigh overflow-hidden group';
    const selectionClasses = selected
        ? 'ring-2 ring-primary border-primary/30'
        : 'hover:border-primary/30';
    const hoverEffect =
        mode === 'selection'
            ? 'hover:shadow-lg transition-all duration-200'
            : '';

    const cardClasses = `${baseClasses} ${
        mode === 'selection' ? selectionClasses : ''
    } ${hoverEffect} ${className}`;

    const CardWrapper = mode === 'selection' ? 'button' : 'div';

    return (
        <CardWrapper
            className={cardClasses}
            onClick={onClick}
            type={mode === 'selection' ? 'button' : undefined}
        >
            {/* Location Image */}
            <div className="relative h-32 overflow-hidden">
                <img
                    src={location.imgBgPath || location.imgBannerPath}
                    alt={location.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3">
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
                {mode === 'selection' && selected && (
                    <div className="absolute top-3 left-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-surfaceContainer">
                            <FiCheck size={14} />
                        </div>
                    </div>
                )}
            </div>

            {/* Location Details */}
            <div className="p-4 text-left">
                <div className="mb-4 flex items-center">
                    {/* Location Logo */}
                    <div className="shrink-0">
                        <img
                            src={location.imgBannerPath}
                            alt={location.name}
                            className="h-12 w-12 object-contain"
                        />
                    </div>
                    {/* Vertical divider */}
                    <div className="mx-3 h-12 w-px border border-tertiaryContainer" />
                    {/* Location Name */}
                    <div className="min-w-0 flex-1">
                        <h3 className="truncate text-lg font-bold text-onSurface">
                            {location.name}
                        </h3>
                    </div>
                </div>
                <p className="line-clamp-2 text-sm text-onSurface/70">
                    {location.description}
                </p>
            </div>
        </CardWrapper>
    );
}
