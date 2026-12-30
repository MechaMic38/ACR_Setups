import React from 'react';

import { Link } from '@inertiajs/react';
import { FiChevronRight } from 'react-icons/fi';

import { Vehicle } from '@/types/catalog';

import * as webVehicleRoutes from '@/routes/vehicles';

import LinkButton from '../ui/link-button';

interface VehicleSetupCardProps {
    vehicle: Vehicle;
}

export default function VehicleSetupCard({ vehicle }: VehicleSetupCardProps) {
    return (
        <div className="group overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer transition-all duration-200 hover:border-primary/30 hover:shadow-lg">
            {/* Vehicle Image - Full width with object-cover */}
            <div className="relative h-48 overflow-hidden">
                <img
                    src={vehicle.imgPath}
                    alt={vehicle.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-4 right-4">
                    <span className="inline-flex items-center rounded-full bg-surfaceContainer/90 px-3 py-1 text-xs font-medium text-onSurface backdrop-blur-sm">
                        {vehicle.category.name}
                    </span>
                </div>
            </div>

            {/* Vehicle Details */}
            <div className="p-6">
                <div className="mb-4 flex items-center">
                    {/* Manufacturer Logo */}
                    <div className="shrink-0">
                        <img
                            src={vehicle.manufacturer.imgPath}
                            alt={vehicle.manufacturer.name}
                            className="h-12 w-12 object-contain"
                        />
                    </div>
                    {/* Vertical divider */}
                    <div className="mx-3 h-12 w-px border border-tertiaryContainer" />
                    {/* Manufacturer Name and Vehicle Name */}
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-onSurface/70">
                            {vehicle.manufacturer.name}
                        </p>
                        <h3 className="truncate text-lg font-bold text-onSurface">
                            {vehicle.name}
                        </h3>
                    </div>
                </div>
                <LinkButton
                    href={webVehicleRoutes.show(vehicle.id)}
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
