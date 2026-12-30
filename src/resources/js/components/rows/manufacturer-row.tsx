import { FiEye } from 'react-icons/fi';

import { Manufacturer } from '@/types/catalog';

import Button from '../ui/button';

interface ManufacturerRowProps {
    manufacturer: Manufacturer;
    onShowManufacturer: (
        manufacturer: ManufacturerRowProps['manufacturer'],
    ) => void;
}

export default function ManufacturerRow({
    manufacturer,
    onShowManufacturer,
}: ManufacturerRowProps) {
    return (
        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-200 hover:border-primary/30">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <img
                        className="h-16 w-16 rounded-lg bg-surfaceContainerHigh object-contain p-2"
                        src={manufacturer.imgPath}
                        alt={manufacturer.name}
                    />
                    <div>
                        <h3 className="text-lg font-semibold text-onSurface">
                            {manufacturer.name}
                        </h3>
                        <p className="mt-1 text-sm text-onSurface/70">
                            ID: {manufacturer.id}
                        </p>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <Button
                        onClick={() => onShowManufacturer(manufacturer)}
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
