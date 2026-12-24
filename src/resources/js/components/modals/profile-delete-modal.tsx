import React, { FormEventHandler } from 'react';

import { Description, DialogPanel, DialogTitle } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { FiAlertCircle, FiAlertTriangle, FiX } from 'react-icons/fi';

import * as webSettingsProfileRoutes from '@/routes/settings/profile';

import InputError from '../form/input-error';
import InputLabel from '../form/input-label';
import TextInput from '../form/text-input';
import Button from '../ui/button';
import BaseModal from './base-modal';

interface ProfileDeleteModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function ProfileDeleteModal({
    isOpen,
    onClose,
}: ProfileDeleteModalProps) {
    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: '',
    });

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();

        destroy(webSettingsProfileRoutes.destroy.url(), {
            preserveScroll: true,
            onSuccess: () => handleClose(),
            onFinish: () => reset(),
        });
    };

    const handleClose = () => {
        onClose();
        clearErrors();
        reset();
    };

    return (
        <BaseModal isOpen={isOpen} onClose={handleClose}>
            <DialogPanel className="w-full max-w-md transform overflow-hidden rounded-xl bg-surfaceContainer shadow-2xl transition-all">
                <div className="flex flex-col">
                    {/* Header Section */}
                    <div className="flex items-center justify-between border-b border-red-500/20 bg-linear-to-r from-red-500/10 to-red-500/5 p-6">
                        <div className="flex items-center">
                            <div className="mr-4 rounded-lg bg-red-500/20 p-3">
                                <FiAlertTriangle className="text-xl text-red-500" />
                            </div>
                            <div>
                                <DialogTitle className="text-2xl font-bold text-onSurface">
                                    Delete Account
                                </DialogTitle>
                                <p className="text-sm text-onSurface/70">
                                    Confirm permanent deletion
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleClose}
                            className="rounded-full p-1 text-onSurface transition-colors duration-200 hover:bg-surfaceContainerHigh hover:text-red-500"
                        >
                            <FiX size={24} />
                        </button>
                    </div>

                    {/* Content Section */}
                    <div className="space-y-6 p-6">
                        {/* Warning Icon */}
                        <div className="flex justify-center">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-red-500/20 bg-red-500/10">
                                <FiAlertTriangle className="text-3xl text-red-500" />
                            </div>
                        </div>

                        {/* Warning Text */}
                        <div className="text-center">
                            <Description className="mb-3 text-lg font-semibold text-onSurface">
                                Are you sure you want to delete your account?
                            </Description>

                            <p className="mb-4 text-onSurface/70">
                                This action cannot be undone. All data
                                associated with this account will be permanently
                                removed.
                            </p>
                        </div>

                        {/* Additional Warning */}
                        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                            <div className="flex items-start">
                                <FiAlertCircle className="mt-0.5 mr-3 shrink-0 text-red-500" />
                                <p className="text-sm text-onSurface/80">
                                    <strong>Warning:</strong> once your account
                                    is deleted, all of its resources and data
                                    will be permanently deleted. Please enter
                                    your password to confirm you would like to
                                    permanently delete your account.
                                </p>
                            </div>
                        </div>

                        {/* Password form */}
                        <form onSubmit={deleteUser}>
                            <div className="mb-6">
                                <InputLabel
                                    htmlFor="password"
                                    value="Password"
                                    className="mb-2 text-onSurface/70"
                                />
                                <TextInput
                                    type="password"
                                    name="password"
                                    value={data.password}
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                    className="w-full"
                                    placeholder="Enter your password to confirm"
                                    error={errors.password}
                                />
                                <InputError
                                    message={errors.password}
                                    className="mt-2"
                                />
                            </div>

                            {/* Footer Section */}
                            <div className="flex justify-end gap-4">
                                <Button
                                    onClick={handleClose}
                                    type="button"
                                    variant="secondary"
                                    appearance="ghost"
                                    size="lg"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant="danger"
                                    appearance="solid"
                                    size="lg"
                                    disabled={processing}
                                >
                                    {processing
                                        ? 'Deleting...'
                                        : 'Delete Account'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </DialogPanel>
        </BaseModal>
    );
}
