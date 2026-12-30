import { DialogPanel, DialogTitle } from '@headlessui/react';
import { BsTools } from 'react-icons/bs';
import { FiPackage, FiX } from 'react-icons/fi';

import { Vehicle } from '@/types/catalog';

import Button from '@/components/ui/button';

import BaseModal from '../base-modal';

interface VehicleShowModalProps {
    isOpen: boolean;
    vehicle: Vehicle | null;
    onClose: () => void;
}

export default function VehicleShowModal({
    isOpen,
    vehicle,
    onClose,
}: VehicleShowModalProps) {
    if (!vehicle) return null;

    return (
        <BaseModal isOpen={isOpen} onClose={onClose}>
            <DialogPanel className="w-full max-w-4xl transform overflow-hidden rounded-xl bg-surfaceContainer shadow-2xl transition-all">
                <div className="flex flex-col md:flex-row">
                    {/* Vehicle Image Section - Full Height */}
                    <div className="flex items-center justify-center bg-linear-to-br from-surfaceContainerHigh to-surfaceContainer p-8 md:w-1/2">
                        <div className="relative flex h-80 w-full items-center justify-center md:h-96">
                            <div className="bg-gradient-radial absolute inset-0 from-primary/10 to-transparent opacity-50"></div>
                            <img
                                src={vehicle.imgPath}
                                alt={vehicle.name}
                                className="relative z-10 max-h-full max-w-full object-contain drop-shadow-2xl"
                            />
                        </div>
                    </div>

                    {/* Details Section */}
                    <div className="flex flex-col p-8 md:w-1/2">
                        <div className="mb-6 flex items-start justify-between">
                            <div>
                                <DialogTitle className="text-3xl font-bold text-onSurface">
                                    {vehicle.name}
                                </DialogTitle>
                                <p className="mt-1 text-onSurface/70">
                                    Vehicle Details
                                </p>
                            </div>
                            <button
                                onClick={onClose}
                                className="rounded-full p-1 text-onSurface transition-colors duration-200 hover:bg-surfaceContainerHigh hover:text-primary"
                            >
                                <FiX size={24} />
                            </button>
                        </div>

                        <div className="mb-8 grow space-y-6">
                            {/* Manufacturer */}
                            <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                                <div className="flex items-center">
                                    <div className="mr-4 rounded-lg bg-primaryContainer/20 p-3">
                                        <BsTools className="text-xl text-primary" />
                                    </div>
                                    <div className="grow">
                                        <p className="mb-1 text-sm text-onSurface/70">
                                            Manufacturer
                                        </p>
                                        <div className="flex items-center">
                                            <img
                                                src={
                                                    vehicle.manufacturer.imgPath
                                                }
                                                alt={vehicle.manufacturer.name}
                                                className="mr-3 h-8 w-8 object-contain"
                                            />
                                            <p className="font-semibold text-onSurface">
                                                {vehicle.manufacturer.name}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Category */}
                            <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                                <div className="flex items-center">
                                    <div className="mr-4 rounded-lg bg-tertiaryContainer/20 p-3">
                                        <FiPackage className="text-xl text-tertiary" />
                                    </div>
                                    <div className="grow">
                                        <p className="mb-1 text-sm text-onSurface/70">
                                            Category
                                        </p>
                                        <div className="flex items-center">
                                            <p className="font-semibold text-onSurface">
                                                {vehicle.category.name}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-surfaceContainerHigh pt-6">
                            <Button
                                className="w-full"
                                type="button"
                                onClick={onClose}
                                variant="secondary"
                                appearance="ghost"
                                size="lg"
                            >
                                Close Details
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogPanel>
        </BaseModal>
    );
}
