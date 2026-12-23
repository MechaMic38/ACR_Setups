import { useState } from 'react';

import { Description, DialogPanel, DialogTitle } from '@headlessui/react';
import {
    FiAlertCircle,
    FiAlertTriangle,
    FiTrash2,
    FiUser,
    FiX,
} from 'react-icons/fi';

import { User } from '@/types';

import * as apiUserRoutes from '@/routes/api/users';

import useAxiosForm from '@/hooks/use-axios-form';

import BaseModal from '../base-modal';

interface UserDeleteModalProps {
    isOpen: boolean;
    user: User | null;
    onClose: () => void;
    onSuccess: () => void;
}

export default function UserDeleteModal({
    isOpen,
    user,
    onClose,
    onSuccess,
}: UserDeleteModalProps) {
    const { delete: deleteUser, isProcessing } = useAxiosForm<void>([]);

    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleDelete = () => {
        if (!user) return;

        deleteUser(apiUserRoutes.destroy.url(user.id), {
            onSuccess: () => {
                onSuccess();
                onClose();
            },
            onError: (error) => {
                setShowError(true);
                setErrorMessage(
                    error.response?.data?.message ||
                        'An error occurred while deleting the user. Please try again.',
                );
            },
        });
    };

    const handleClose = () => {
        setShowError(false);
        setErrorMessage('');
        onClose();
    };

    if (!user) return null;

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
                                    Delete User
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
                        {/* Error Message */}
                        {showError && (
                            <div className="flex items-start rounded-lg border border-red-400 bg-red-100 px-4 py-3 text-red-700">
                                <FiAlertCircle className="mt-0.5 mr-2 shrink-0 text-red-600" />
                                <span>{errorMessage}</span>
                                <button
                                    onClick={() => setShowError(false)}
                                    className="ml-auto text-red-700 hover:text-red-900"
                                >
                                    <FiX size={18} />
                                </button>
                            </div>
                        )}

                        {/* Warning Icon */}
                        <div className="flex justify-center">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-red-500/20 bg-red-500/10">
                                <FiAlertTriangle className="text-3xl text-red-500" />
                            </div>
                        </div>

                        {/* Warning Text */}
                        <div className="text-center">
                            <Description className="mb-3 text-lg font-semibold text-onSurface">
                                Are you sure you want to delete this user?
                            </Description>

                            <p className="mb-4 text-onSurface/70">
                                This action cannot be undone. All data
                                associated with this account will be permanently
                                removed.
                            </p>
                        </div>

                        {/* User Preview */}
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4">
                            <div className="flex items-center">
                                <div className="mr-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                                    <FiUser className="text-2xl text-primary" />
                                </div>
                                <div className="grow">
                                    <h3 className="text-xl font-bold text-onSurface">
                                        {user.username}
                                    </h3>
                                    <p className="text-sm text-onSurface/70">
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Additional Warning */}
                        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                            <div className="flex items-start">
                                <FiAlertCircle className="mt-0.5 mr-3 shrink-0 text-red-500" />
                                <p className="text-sm text-onSurface/80">
                                    <strong>Warning:</strong> This action will
                                    permanently remove this user from the
                                    system. Please ensure you want to proceed.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Footer Section */}
                    <div className="p-6 pt-0">
                        <div className="flex justify-end space-x-3">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-xl bg-surfaceContainer px-6 py-3 font-medium text-onSurface transition-colors duration-200 hover:bg-surfaceContainerHigh"
                                disabled={isProcessing}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={isProcessing}
                                className={`flex items-center rounded-xl px-6 py-3 font-medium transition-colors duration-200 ${
                                    isProcessing
                                        ? 'cursor-not-allowed bg-surfaceContainer text-onSurface/50'
                                        : 'transform bg-red-500 text-surfaceContainer hover:scale-105 hover:bg-red-600 hover:shadow-lg'
                                }`}
                            >
                                <FiTrash2 className="mr-2" />
                                {isProcessing ? 'Deleting...' : 'Delete User'}
                            </button>
                        </div>
                    </div>
                </div>
            </DialogPanel>
        </BaseModal>
    );
}
