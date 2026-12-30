import { FiEye } from 'react-icons/fi';

import { Vehicle } from '@/types/catalog';

import Button from '../ui/button';

interface VehicleRowProps {
    vehicle: Vehicle;
    onShowVehicle: (vehicle: Vehicle) => void;
}

export default function VehicleRow({
    vehicle,
    onShowVehicle,
}: VehicleRowProps) {
    return (
        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-200 hover:border-primary/30">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <img
                        className="h-16 w-24 rounded-lg bg-surfaceContainerHigh object-cover"
                        src={vehicle.imgPath}
                        alt={vehicle.name}
                    />
                    <div>
                        <h3 className="text-lg font-semibold text-onSurface">
                            {vehicle.name}
                        </h3>
                        <div className="mt-1 flex items-center space-x-4">
                            <div className="flex items-center">
                                <img
                                    className="mr-2 h-5 w-5 object-contain"
                                    src={vehicle.manufacturer.imgPath}
                                    alt={vehicle.manufacturer.name}
                                />
                                <span className="text-sm text-onSurface/70">
                                    {vehicle.manufacturer.name}
                                </span>
                            </div>
                            <div className="flex items-center">
                                <span className="text-sm text-onSurface/70">
                                    {vehicle.category.name}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <Button
                        onClick={() => onShowVehicle(vehicle)}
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
