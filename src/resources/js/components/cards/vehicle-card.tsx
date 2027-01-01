import { FiCheck } from 'react-icons/fi';

import { Vehicle } from '@/types/catalog';

interface VehicleCardProps {
    vehicle: Vehicle;
    mode?: 'display' | 'selection';
    selected?: boolean;
    onSelect?: (vehicle: Vehicle) => void;
    className?: string;
}

export default function VehicleCard({
    vehicle,
    mode = 'display',
    selected = false,
    onSelect,
    className = '',
}: VehicleCardProps) {
    const onClick = () => {
        if (mode === 'selection' && onSelect) {
            onSelect(vehicle);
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
            {/* Vehicle Image */}
            <div className="relative h-32 overflow-hidden bg-surfaceContainerHigh">
                <img
                    src={vehicle.imgPath}
                    alt={vehicle.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center rounded-full bg-surfaceContainer/90 px-3 py-1 text-xs font-medium text-onSurface backdrop-blur-sm">
                        {vehicle.category.name}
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

            {/* Vehicle Details */}
            <div className="p-4 text-left">
                <div className="flex items-center">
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
            </div>
        </CardWrapper>
    );
}
