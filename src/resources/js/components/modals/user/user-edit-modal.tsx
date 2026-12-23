import { useEffect, useState } from 'react';

import { DialogPanel, DialogTitle, Field, Label } from '@headlessui/react';
import { FiAlertCircle, FiCheck, FiShield, FiUser, FiX } from 'react-icons/fi';

import { User } from '@/types';

import * as apiUserRoutes from '@/routes/api/users';

import useAxiosForm from '@/hooks/use-axios-form';

import InputError from '@/components/form/input-error';

import BaseModal from '../base-modal';

interface UserEditModalProps {
    isOpen: boolean;
    user: User | null;
    onClose: () => void;
    onSuccess: (user: User) => void;
}

export default function UserEditModal({
    isOpen,
    user,
    onClose,
    onSuccess,
}: UserEditModalProps) {
    const {
        data,
        setData,
        patch: updateUser,
        isProcessing,
        errors,
        clearErrors,
    } = useAxiosForm<User, { role: string }>({
        role: 'user',
    });

    const [showSuccess, setShowSuccess] = useState(false);
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // Initialize form with user data
    useEffect(() => {
        if (user && isOpen) {
            setData({ role: user.role });
            clearErrors();
            setShowSuccess(false);
            setShowError(false);
            setErrorMessage('');
        }
    }, [user, isOpen]);

    const handleRoleChange = (role: 'admin' | 'user') => {
        setData({ role });

        // Clear error when user changes role
        if (errors.role) {
            clearErrors();
            setShowError(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setShowSuccess(false);
        setShowError(false);
        setErrorMessage('');

        if (!user) return;

        updateUser(apiUserRoutes.update.url(user.id), {
            onSuccess: (res) => {
                setShowSuccess(true);
                setTimeout(() => {
                    onSuccess(res.data);
                    onClose();
                }, 1500);
            },
            onError: (error) => {
                setShowError(true);
                setErrorMessage(
                    error.response?.data?.message ||
                        'An error occurred while updating the user role. Please try again.',
                );
            },
        });
    };

    const handleClose = () => {
        setShowSuccess(false);
        setShowError(false);
        setErrorMessage('');
        clearErrors();
        onClose();
    };

    if (!user) return null;

    return (
        <BaseModal isOpen={isOpen} onClose={handleClose}>
            <DialogPanel className="w-full max-w-md transform overflow-hidden rounded-xl bg-surfaceContainer shadow-2xl transition-all">
                <div className="flex flex-col">
                    {/* Header Section */}
                    <div className="flex items-center justify-between bg-linear-to-r from-surfaceContainerHigh to-surfaceContainer p-6">
                        <div className="flex items-center">
                            <div className="mr-4 rounded-lg bg-primaryContainer/20 p-3">
                                <FiShield className="text-xl text-primary" />
                            </div>
                            <div>
                                <DialogTitle className="text-2xl font-bold text-onSurface">
                                    Update User Role
                                </DialogTitle>
                                <p className="text-sm text-onSurface/70">
                                    Modify user permissions
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleClose}
                            className="rounded-full p-1 text-onSurface transition-colors duration-200 hover:bg-surfaceContainerHigh hover:text-primary"
                        >
                            <FiX size={24} />
                        </button>
                    </div>

                    {/* Content Section */}
                    <div className="space-y-6 p-6">
                        {/* Success Message */}
                        {showSuccess && (
                            <div className="flex items-center rounded-lg border border-green-400 bg-green-100 px-4 py-3 text-green-700">
                                <FiCheck className="mr-2 text-green-600" />
                                <span>User role updated successfully!</span>
                            </div>
                        )}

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

                        {/* User Info */}
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4">
                            <div className="flex items-center">
                                <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                                    <FiUser className="text-xl text-primary" />
                                </div>
                                <div className="grow">
                                    <h3 className="text-lg font-bold text-onSurface">
                                        {user.username}
                                    </h3>
                                    <p className="text-sm text-onSurface/70">
                                        {user.email}
                                    </p>
                                    <div className="mt-1">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                user.role === 'admin'
                                                    ? 'border border-red-200 bg-red-100 text-red-800'
                                                    : 'border border-surfaceContainerHigh bg-surfaceContainer text-onSurface'
                                            }`}
                                        >
                                            Current:{' '}
                                            {user.role === 'admin'
                                                ? 'Administrator'
                                                : 'Regular User'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Role Selection */}
                        <Field className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                            <div className="mb-4 flex items-center">
                                <div className="mr-3 rounded-lg bg-secondaryContainer/20 p-2">
                                    <FiShield className="text-lg text-secondary" />
                                </div>
                                <Label className="block text-sm font-medium text-onSurface/70">
                                    Select New Role
                                </Label>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <label
                                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border p-4 transition-all duration-200 ${
                                        data.role === 'admin'
                                            ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                                            : 'border-surfaceContainerHigh hover:border-primary/30 hover:bg-surfaceContainer/50'
                                    }`}
                                    onClick={() => handleRoleChange('admin')}
                                >
                                    <input
                                        type="radio"
                                        name="role"
                                        value="admin"
                                        checked={data.role === 'admin'}
                                        onChange={() => {}}
                                        className="hidden"
                                    />
                                    <FiShield
                                        className={`mb-2 text-lg ${
                                            data.role === 'admin'
                                                ? 'text-primary'
                                                : 'text-onSurface/70'
                                        }`}
                                    />
                                    <div className="text-center">
                                        <div className="font-medium text-onSurface">
                                            Administrator
                                        </div>
                                        <div className="mt-1 text-xs text-onSurface/60">
                                            Full access
                                        </div>
                                    </div>
                                </label>

                                <label
                                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border p-4 transition-all duration-200 ${
                                        data.role === 'user'
                                            ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                                            : 'border-surfaceContainerHigh hover:border-primary/30 hover:bg-surfaceContainer/50'
                                    }`}
                                    onClick={() => handleRoleChange('user')}
                                >
                                    <input
                                        type="radio"
                                        name="role"
                                        value="user"
                                        checked={data.role === 'user'}
                                        onChange={() => {}}
                                        className="hidden"
                                    />
                                    <FiUser
                                        className={`mb-2 text-lg ${
                                            data.role === 'user'
                                                ? 'text-primary'
                                                : 'text-onSurface/70'
                                        }`}
                                    />
                                    <div className="text-center">
                                        <div className="font-medium text-onSurface">
                                            Regular User
                                        </div>
                                        <div className="mt-1 text-xs text-onSurface/60">
                                            Limited access
                                        </div>
                                    </div>
                                </label>
                            </div>

                            <p className="mt-4 rounded-lg bg-surfaceContainerHigh p-3 text-sm text-onSurface/60">
                                <FiAlertCircle className="mr-1 inline text-sm" />
                                Administrators have full access to the admin
                                panel and system settings.
                            </p>

                            {errors.role && (
                                <p className="mt-3 flex items-center text-sm text-red-500">
                                    <FiAlertCircle className="mr-1" />
                                    {errors.role}
                                </p>
                            )}
                            <InputError message={errors.role} />
                        </Field>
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
                                type="submit"
                                onClick={handleSubmit}
                                disabled={
                                    isProcessing || data.role === user.role
                                }
                                className={`flex items-center rounded-xl px-6 py-3 font-medium transition-colors duration-200 ${
                                    isProcessing || data.role === user.role
                                        ? 'cursor-not-allowed bg-surfaceContainer text-onSurface/50'
                                        : 'hover:bg-primary-600 bg-primary text-surfaceContainer'
                                }`}
                            >
                                <FiCheck className="mr-2" />
                                {isProcessing ? 'Updating...' : 'Update Role'}
                            </button>
                        </div>
                    </div>
                </div>
            </DialogPanel>
        </BaseModal>
    );
}
