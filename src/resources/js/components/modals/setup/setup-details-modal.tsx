import { FormEvent, Fragment, useEffect, useState } from 'react';

import {
    Dialog,
    DialogBackdrop,
    DialogDescription,
    DialogPanel,
    DialogTitle,
    Field,
    Label,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import { FiX } from 'react-icons/fi';

import {
    SETUP_DESCRIPTION_MAX_LENGTH,
    SETUP_TITLE_MAX_LENGTH,
} from '@/constants';

import InputError from '@/components/form/input-error';
import TextInput from '@/components/form/text-input';
import TextArea from '@/components/form/textarea';
import Button from '@/components/ui/button';

export interface SetupDetails {
    title: string;
    description: string;
}

export interface SetupDetailsModalProps extends SetupDetails {
    isOpen: boolean;
    isSaving?: boolean;
    errors?: Record<string, string>;
    onClose: () => void;
    onSave: (details: SetupDetails) => void;
}

export function SetupDetailsModal({
    isOpen,
    isSaving,
    errors,
    title,
    description,
    onClose,
    onSave,
}: SetupDetailsModalProps) {
    const [draftTitle, setDraftTitle] = useState(title);
    const [draftDescription, setDraftDescription] = useState(description);

    // Start each editing session from the latest values held by the page.
    useEffect(() => {
        if (!isOpen) return;

        setDraftTitle(title);
        setDraftDescription(description);
    }, [isOpen, title, description]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        onSave({
            title: draftTitle.trim(),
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
                                            className="shrink-0 cursor-pointer rounded-lg p-2 text-onSurface/55 transition-colors hover:bg-surfaceContainerHigh hover:text-onSurface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                        >
                                            <FiX className="h-5 w-5" />
                                        </button>
                                    </div>

                                    <div className="space-y-5 px-5 py-6 sm:px-7">
                                        <Field>
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <Label className="text-sm font-semibold text-onSurface">
                                                    Title{' '}
                                                    <span className="text-error">
                                                        *
                                                    </span>
                                                </Label>
                                                <span
                                                    className={`text-xs tabular-nums ${draftTitle.length > SETUP_TITLE_MAX_LENGTH - 10 ? 'text-warning' : 'text-onSurface/45'}`}
                                                >
                                                    {draftTitle.length} /{' '}
                                                    {SETUP_TITLE_MAX_LENGTH}
                                                </span>
                                            </div>

                                            <TextInput
                                                type="text"
                                                name="title"
                                                placeholder="Give your setup a descriptive name"
                                                required
                                                value={draftTitle}
                                                onChange={(event) => {
                                                    setDraftTitle(
                                                        event.target.value,
                                                    );
                                                }}
                                                error={errors?.['title']}
                                            />

                                            <InputError
                                                className="text-xs"
                                                message={errors?.['title']}
                                            />
                                        </Field>

                                        <Field>
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <Label className="text-sm font-semibold text-onSurface">
                                                    Description{' '}
                                                    <span className="font-normal text-onSurface/45">
                                                        (optional)
                                                    </span>
                                                </Label>
                                                <span className="text-xs text-onSurface/45 tabular-nums">
                                                    {draftDescription.length} /{' '}
                                                    {
                                                        SETUP_DESCRIPTION_MAX_LENGTH
                                                    }
                                                </span>
                                            </div>

                                            <TextArea
                                                name="description"
                                                placeholder="Describe how the setup behaves, what it is optimized for, or share useful tips with other drivers..."
                                                value={draftDescription}
                                                rows={5}
                                                onChange={(event) =>
                                                    setDraftDescription(
                                                        event.target.value,
                                                    )
                                                }
                                                error={errors?.['description']}
                                            />

                                            <InputError
                                                className="text-xs"
                                                message={
                                                    errors?.['description']
                                                }
                                            />
                                        </Field>
                                    </div>

                                    <div className="flex flex-col-reverse gap-2 border-t border-surfaceContainerHigh bg-surface/40 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                                        <Button
                                            type="button"
                                            disabled={isSaving}
                                            onClick={onClose}
                                            variant="secondary"
                                            appearance="ghost"
                                            size="md"
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={isSaving}
                                            variant="primary"
                                            appearance="solid"
                                            size="md"
                                        >
                                            {isSaving
                                                ? 'Saving...'
                                                : 'Apply Details'}
                                        </Button>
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
