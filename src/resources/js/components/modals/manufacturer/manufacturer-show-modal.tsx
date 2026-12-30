import { DialogPanel, DialogTitle } from '@headlessui/react';
import { BsTools } from 'react-icons/bs';
import { FiX } from 'react-icons/fi';

import { Manufacturer } from '@/types/catalog';

import Button from '@/components/ui/button';

import BaseModal from '../base-modal';

interface ManufacturerShowModalProps {
    isOpen: boolean;
    manufacturer: Manufacturer | null;
    onClose: () => void;
}

export default function ManufacturerShowModal({
    isOpen,
    manufacturer,
    onClose,
}: ManufacturerShowModalProps) {
    if (!manufacturer) return null;

    return (
        <BaseModal isOpen={isOpen} onClose={onClose}>
            <DialogPanel className="w-full max-w-md transform overflow-hidden rounded-xl bg-surfaceContainer shadow-2xl transition-all">
                <div className="flex flex-col">
                    {/* Header Section */}
                    <div className="flex items-center justify-between bg-linear-to-r from-surfaceContainerHigh to-surfaceContainer p-6">
                        <div className="flex items-center">
                            <div className="mr-4 rounded-lg bg-primaryContainer/20 p-3">
                                <BsTools className="text-xl text-primary" />
                            </div>
                            <div>
                                <DialogTitle className="text-2xl font-bold text-onSurface">
                                    Manufacturer Details
                                </DialogTitle>
                                <p className="text-sm text-onSurface/70">
                                    View manufacturer information
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="rounded-full p-1 text-onSurface transition-colors duration-200 hover:bg-surfaceContainerHigh hover:text-primary"
                        >
                            <FiX size={24} />
                        </button>
                    </div>

                    {/* Content Section */}
                    <div className="space-y-6 p-6">
                        {/* Image Preview - Centered with decorative elements */}
                        <div className="flex justify-center">
                            <div className="group relative">
                                <div className="bg-gradient-radial absolute inset-0 rounded-xl from-primary/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
                                <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-6 transition-all duration-300 group-hover:border-primary/30 group-hover:shadow-lg">
                                    <img
                                        src={manufacturer.imgPath}
                                        alt={manufacturer.name}
                                        className="h-48 w-48 transform object-contain transition-transform duration-300 group-hover:scale-105"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Name Display */}
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-secondaryContainer/20 p-2">
                                    <BsTools className="text-lg text-secondary" />
                                </div>
                                <div className="grow">
                                    <p className="mb-1 text-sm text-onSurface/70">
                                        Manufacturer Name
                                    </p>
                                    <p className="text-lg font-semibold text-onSurface">
                                        {manufacturer.name}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Section */}
                    <div className="p-6 pt-0">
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
            </DialogPanel>
        </BaseModal>
    );
}
