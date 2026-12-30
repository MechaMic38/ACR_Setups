import { useEffect, useState } from 'react';

import { DialogPanel, DialogTitle } from '@headlessui/react';
import { FiCalendar, FiCloud, FiInfo, FiMap, FiX } from 'react-icons/fi';

import { Location } from '@/types/catalog';

import { SURFACE_TYPES_MAP } from '@/constants';

import * as apiLocationRoutes from '@/routes/api/locations';

import useAxiosForm from '@/hooks/use-axios-form';

import Button from '@/components/ui/button';

import BaseModal from '../base-modal';

interface LocationShowModalProps {
    isOpen: boolean;
    location: Location | null;
    onClose: () => void;
}

export default function LocationShowModal({
    isOpen,
    onClose,
    location: incompleteLocation,
}: LocationShowModalProps) {
    const { get: getLocation } = useAxiosForm<Location>([]);

    const [location, setLocation] = useState<Location | null>();

    useEffect(() => {
        if (incompleteLocation && isOpen) {
            getLocation(apiLocationRoutes.show.url(incompleteLocation.id), {
                onSuccess: (response) => {
                    setLocation(response.data);
                },
            });
        }
    }, [incompleteLocation, isOpen]);

    if (!location) return null;

    return (
        <BaseModal isOpen={isOpen} onClose={onClose}>
            <DialogPanel className="w-full max-w-6xl transform overflow-hidden rounded-xl bg-surfaceContainer shadow-2xl transition-all">
                <div className="flex flex-col md:flex-row">
                    {/* Vehicle Image Section - Full Height */}
                    <div className="flex items-center justify-center bg-linear-to-br from-surfaceContainerHigh to-surfaceContainer md:w-3/5">
                        <div className="relative flex h-full w-full items-center justify-center">
                            {/* Use the location.imgBgPath as background */}
                            <div
                                className="absolute inset-0 bg-cover bg-center"
                                style={{
                                    backgroundImage: `url(${location.imgBgPath})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                }}
                            ></div>
                            <img
                                src={location.imgBannerPath}
                                alt={location.name}
                                className="relative z-10 max-h-full max-w-full object-contain drop-shadow-2xl"
                            />
                        </div>
                    </div>

                    {/* Details Section */}
                    <div className="flex flex-col p-8 md:w-2/5">
                        <div className="mb-6 flex items-start justify-between">
                            <div>
                                <DialogTitle className="text-3xl font-bold text-onSurface">
                                    {location.name}
                                </DialogTitle>
                                <p className="mt-1 text-onSurface/70">
                                    Location Details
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
                            {/* Description */}
                            <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                                <div className="flex items-center">
                                    <div className="mr-4 rounded-lg bg-primaryContainer/20 p-3">
                                        <FiInfo className="text-xl text-primary" />
                                    </div>
                                    <div className="grow">
                                        <p className="mb-1 text-sm text-onSurface/70">
                                            Description
                                        </p>
                                        <p className="text-onSurface">
                                            {location.description}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Surface Type */}
                            <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                                <div className="flex items-center">
                                    <div className="mr-4 rounded-lg bg-primaryContainer/20 p-3">
                                        <FiMap className="text-xl text-primary" />
                                    </div>
                                    <div className="grow">
                                        <p className="mb-1 text-sm text-onSurface/70">
                                            Surface Type
                                        </p>
                                        <div className="flex flex-wrap gap-3">
                                            <div className="flex items-center rounded-lg bg-surfaceContainerHigh px-3 py-1">
                                                {SURFACE_TYPES_MAP[
                                                    location.surfaceType as keyof typeof SURFACE_TYPES_MAP
                                                ]?.icon || <FiMap />}
                                                <span className="ml-2 text-onSurface capitalize">
                                                    {SURFACE_TYPES_MAP[
                                                        location.surfaceType as keyof typeof SURFACE_TYPES_MAP
                                                    ]?.text ||
                                                        location.surfaceType}
                                                </span>
                                            </div>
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
