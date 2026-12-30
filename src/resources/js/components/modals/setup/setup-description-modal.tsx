import {
    Dialog,
    DialogBackdrop,
    DialogDescription,
    DialogPanel,
    DialogTitle,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import { FiX } from 'react-icons/fi';
import { Fragment } from 'react/jsx-runtime';

export interface SetupDescriptionModalProps {
    title: string;
    description?: string;
    isOpen: boolean;
    onClose: () => void;
}

export default function SetupDescriptionModal({
    title,
    description,
    isOpen,
    onClose,
}: SetupDescriptionModalProps) {
    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <DialogBackdrop className="fixed inset-0 bg-black/65 backdrop-blur-sm" />
                </TransitionChild>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-200"
                            enterFrom="translate-y-2 scale-95 opacity-0"
                            enterTo="translate-y-0 scale-100 opacity-100"
                            leave="ease-in duration-150"
                            leaveFrom="translate-y-0 scale-100 opacity-100"
                            leaveTo="translate-y-2 scale-95 opacity-0"
                        >
                            <DialogPanel className="w-full max-w-2xl overflow-hidden rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer shadow-2xl shadow-black/30">
                                <div className="flex items-start justify-between gap-4 border-b border-surfaceContainerHigh px-5 py-5 sm:px-7">
                                    <div className="min-w-0">
                                        <DialogTitle className="text-xl font-bold text-onSurface sm:text-2xl">
                                            {title}
                                        </DialogTitle>
                                        <DialogDescription className="mt-1 text-xs font-semibold tracking-widest text-onSurface/45 uppercase">
                                            Setup Description
                                        </DialogDescription>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={onClose}
                                        aria-label="Close description"
                                        className="shrink-0 rounded-lg p-2 text-onSurface/55 transition-colors hover:bg-surfaceContainerHigh hover:text-onSurface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                    >
                                        <FiX className="h-5 w-5" />
                                    </button>
                                </div>

                                <div className="max-h-[65vh] overflow-y-auto px-5 py-6 sm:px-7">
                                    <p className="text-sm leading-7 break-words whitespace-pre-wrap text-onSurface/80 sm:text-base">
                                        {description}
                                    </p>
                                </div>

                                <div className="flex justify-end border-t border-surfaceContainerHigh bg-surface/40 px-5 py-4 sm:px-7">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-onPrimary shadow-sm transition-colors hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                    >
                                        Close
                                    </button>
                                </div>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
