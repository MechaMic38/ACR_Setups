import { FormEvent, Fragment, useEffect, useState } from 'react';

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

import {
    SETUP_DESCRIPTION_MAX_LENGTH,
    SETUP_TITLE_MAX_LENGTH,
} from '@/constants';

export interface SetupDetails {
    title: string;
    description: string;
}

export interface SetupDetailsModalProps extends SetupDetails {
    isOpen: boolean;
    onClose: () => void;
    onSave: (details: SetupDetails) => void;
}

export function SetupDetailsModal({
    isOpen,
    title,
    description,
    onClose,
    onSave,
}: SetupDetailsModalProps) {
    const [draftTitle, setDraftTitle] = useState(title);
    const [draftDescription, setDraftDescription] = useState(description);
    const [titleError, setTitleError] = useState<string | null>(null);

    // Start each editing session from the latest values held by the page.
    useEffect(() => {
        if (!isOpen) return;

        setDraftTitle(title);
        setDraftDescription(description);
        setTitleError(null);
    }, [isOpen, title, description]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const normalizedTitle = draftTitle.trim();

        if (!normalizedTitle) {
            setTitleError('Please provide a title for your setup.');
            return;
        }

        onSave({
            title: normalizedTitle,
            description: draftDescription.trim(),
        });
    };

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
                            <DialogPanel className="w-full max-w-xl overflow-hidden rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer shadow-2xl shadow-black/30">
                                <form onSubmit={handleSubmit}>
                                    <div className="flex items-start justify-between gap-4 border-b border-surfaceContainerHigh px-5 py-5 sm:px-7">
                                        <div className="min-w-0">
                                            <DialogTitle className="text-xl font-bold text-onSurface sm:text-2xl">
                                                Setup Details
                                            </DialogTitle>
                                            <DialogDescription className="mt-1 text-sm leading-relaxed text-onSurface/60">
                                                Give your setup a name and add
                                                any information that might be
                                                useful to other drivers.
                                            </DialogDescription>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={onClose}
                                            aria-label="Close setup details"
                                            className="shrink-0 rounded-lg p-2 text-onSurface/55 transition-colors hover:bg-surfaceContainerHigh hover:text-onSurface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                        >
                                            <FiX className="h-5 w-5" />
                                        </button>
                                    </div>

                                    <div className="space-y-5 px-5 py-6 sm:px-7">
                                        <div>
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <label
                                                    htmlFor="setup-title"
                                                    className="text-sm font-semibold text-onSurface"
                                                >
                                                    Title{' '}
                                                    <span className="text-error">
                                                        *
                                                    </span>
                                                </label>
                                                <span
                                                    className={`text-xs tabular-nums ${draftTitle.length > SETUP_TITLE_MAX_LENGTH - 10 ? 'text-warning' : 'text-onSurface/45'}`}
                                                >
                                                    {draftTitle.length} /{' '}
                                                    {SETUP_TITLE_MAX_LENGTH}
                                                </span>
                                            </div>

                                            <input
                                                id="setup-title"
                                                type="text"
                                                value={draftTitle}
                                                maxLength={
                                                    SETUP_TITLE_MAX_LENGTH
                                                }
                                                autoComplete="off"
                                                onChange={(event) => {
                                                    setDraftTitle(
                                                        event.target.value,
                                                    );
                                                    if (titleError)
                                                        setTitleError(null);
                                                }}
                                                aria-invalid={Boolean(
                                                    titleError,
                                                )}
                                                aria-describedby={
                                                    titleError
                                                        ? 'setup-title-error'
                                                        : undefined
                                                }
                                                className={`w-full rounded-xl border bg-surface px-4 py-3 text-sm text-onSurface transition-colors outline-none placeholder:text-onSurface/35 focus:ring-2 focus:ring-primary/20 ${titleError ? 'border-error focus:border-error' : 'border-surfaceContainerHigh focus:border-primary'}`}
                                                placeholder="Give your setup a descriptive name"
                                            />

                                            {titleError ? (
                                                <p
                                                    id="setup-title-error"
                                                    className="mt-2 text-xs text-error"
                                                >
                                                    {titleError}
                                                </p>
                                            ) : (
                                                <p className="mt-2 text-xs text-onSurface/45">
                                                    Choose a concise name that
                                                    makes your setup easy to
                                                    identify.
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <label
                                                    htmlFor="setup-description"
                                                    className="text-sm font-semibold text-onSurface"
                                                >
                                                    Description{' '}
                                                    <span className="font-normal text-onSurface/45">
                                                        (optional)
                                                    </span>
                                                </label>
                                                <span className="text-xs text-onSurface/45 tabular-nums">
                                                    {draftDescription.length} /{' '}
                                                    {
                                                        SETUP_DESCRIPTION_MAX_LENGTH
                                                    }
                                                </span>
                                            </div>

                                            <textarea
                                                id="setup-description"
                                                value={draftDescription}
                                                maxLength={
                                                    SETUP_DESCRIPTION_MAX_LENGTH
                                                }
                                                rows={5}
                                                onChange={(event) =>
                                                    setDraftDescription(
                                                        event.target.value,
                                                    )
                                                }
                                                className="w-full resize-y rounded-xl border border-surfaceContainerHigh bg-surface px-4 py-3 text-sm leading-relaxed text-onSurface transition-colors outline-none placeholder:text-onSurface/35 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                                placeholder="Describe how the setup behaves, what it is optimized for, or share useful tips with other drivers..."
                                            />
                                            <p className="mt-2 text-xs text-onSurface/45">
                                                Up to{' '}
                                                {SETUP_DESCRIPTION_MAX_LENGTH}{' '}
                                                characters.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col-reverse gap-2 border-t border-surfaceContainerHigh bg-surface/40 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer px-5 py-2.5 text-sm font-semibold text-onSurface transition-colors hover:bg-surfaceContainerHigh focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-onPrimary shadow-sm transition-colors hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                        >
                                            Apply Details
                                        </button>
                                    </div>
                                </form>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
