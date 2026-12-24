import { useEffect, useState } from 'react';

import { DialogPanel, DialogTitle, Field, Label } from '@headlessui/react';
import {
    FiAlertCircle,
    FiCheck,
    FiLock,
    FiMail,
    FiShield,
    FiUser,
    FiX,
} from 'react-icons/fi';

import { User } from '@/types';

import * as apiUserRoutes from '@/routes/api/users';

import useAxiosForm from '@/hooks/use-axios-form';

import InputError from '@/components/form/input-error';
import TextInput from '@/components/form/text-input';

import BaseModal from '../base-modal';

interface UserFormData {
    username: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: 'admin' | 'user';
}

interface UserCreateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (user: User) => void;
}

export default function UserCreateModal({
    isOpen,
    onClose,
    onSuccess,
}: UserCreateModalProps) {
    const {
        data,
        setData,
        post: postUser,
        isProcessing,
        errors,
        reset,
        clearErrors,
    } = useAxiosForm<User, UserFormData>({
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'user',
    });

    const [showSuccess, setShowSuccess] = useState(false);
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // Reset form when modal opens
    useEffect(() => {
        if (isOpen) {
            reset();
            clearErrors();
            setShowSuccess(false);
            setShowError(false);
            setErrorMessage('');
        }
    }, [isOpen]);

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => {
        const { name, value } = e.target;

        if (name === 'password') {
            setData((prev) => ({
                ...prev,
                password: value,
                password_confirmation: value
            }));
        } else {
            setData((prev) => ({ ...prev, [name]: value }));
        }

        // Clear error when user starts typing
        if (errors[name as keyof typeof errors]) {
            clearErrors();
            setShowError(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setShowSuccess(false);
        setShowError(false);
        setErrorMessage('');

        postUser(apiUserRoutes.store.url(), {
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
                        'An error occurred while creating the user. Please try again.',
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

    return (
        <BaseModal isOpen={isOpen} onClose={handleClose}>
            <DialogPanel className="w-full max-w-md transform overflow-hidden rounded-xl bg-surfaceContainer shadow-2xl transition-all">
                <div className="flex flex-col">
                    {/* Header Section */}
                    <div className="flex items-center justify-between bg-linear-to-r from-surfaceContainerHigh to-surfaceContainer p-6">
                        <div className="flex items-center">
                            <div className="mr-4 rounded-lg bg-primaryContainer/20 p-3">
                                <FiUser className="text-xl text-primary" />
                            </div>
                            <div>
                                <DialogTitle className="text-2xl font-bold text-onSurface">
                                    Create User
                                </DialogTitle>
                                <p className="text-sm text-onSurface/70">
                                    Add a new user account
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
                                <span>User created successfully!</span>
                            </div>
                        )}

                        {/* Error Message */}
                        {showError && (
                            <div className="flex items-start rounded-lg border border-errorContainer bg-errorContainer/10 px-4 py-3 text-onErrorContainer">
                                <FiAlertCircle className="mt-0.5 mr-2 shrink-0 text-onErrorContainer" />
                                <span>{errorMessage}</span>
                                <button
                                    onClick={() => setShowError(false)}
                                    className="ml-auto text-onErrorContainer hover:text-onErrorContainer"
                                >
                                    <FiX size={18} />
                                </button>
                            </div>
                        )}

                        {/* Username */}
                        <Field className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                            <div className="mb-3 flex items-center">
                                <div className="mr-3 rounded-lg bg-primaryContainer/20 p-2">
                                    <FiUser className="text-lg text-primary" />
                                </div>
                                <Label className="block text-sm font-medium text-onSurface/70">
                                    Username
                                </Label>
                            </div>
                            <TextInput
                                inputClassName="bg-surfaceContainer"
                                type="text"
                                name="username"
                                placeholder="e.g., MechaMic_38"
                                required
                                value={data.username}
                                onChange={handleInputChange}
                                error={errors.username}
                            />
                            <InputError message={errors.username} />
                        </Field>

                        {/* Email */}
                        <Field className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                            <div className="mb-3 flex items-center">
                                <div className="mr-3 rounded-lg bg-secondaryContainer/20 p-2">
                                    <FiMail className="text-lg text-secondary" />
                                </div>
                                <Label className="block text-sm font-medium text-onSurface/70">
                                    Email Address
                                </Label>
                            </div>
                            <TextInput
                                inputClassName="bg-surfaceContainer"
                                type="email"
                                name="email"
                                placeholder="user@example.com"
                                required
                                value={data.email}
                                onChange={handleInputChange}
                                error={errors.email}
                            />
                            <InputError message={errors.email} />
                        </Field>

                        {/* Password */}
                        <Field className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                            <div className="mb-3 flex items-center">
                                <div className="mr-3 rounded-lg bg-tertiaryContainer/20 p-2">
                                    <FiLock className="text-lg text-tertiary" />
                                </div>
                                <Label className="block text-sm font-medium text-onSurface/70">
                                    Password
                                </Label>
                            </div>
                            <div className="relative">
                                <TextInput
                                    inputClassName="bg-surfaceContainer"
                                    type="password"
                                    name="password"
                                    placeholder="Enter password"
                                    required
                                    value={data.password}
                                    onChange={handleInputChange}
                                    error={errors.password}
                                />
                            </div>
                            <p className="mt-2 text-xs text-onSurface/50">
                                Minimum 6 characters
                            </p>
                            <InputError message={errors.password} />
                        </Field>

                        {/* Role */}
                        <Field className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                            <div className="mb-3 flex items-center">
                                <div className="mr-3 rounded-lg bg-primaryContainer/20 p-2">
                                    <FiShield className="text-lg text-primary" />
                                </div>
                                <Label className="block text-sm font-medium text-onSurface/70">
                                    Account Type
                                </Label>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <label
                                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border p-4 transition-all duration-200 ${
                                        data.role === 'admin'
                                            ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                                            : 'border-surfaceContainerHigh hover:border-primary/30 hover:bg-surfaceContainer/50'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="role"
                                        value="admin"
                                        checked={data.role === 'admin'}
                                        onChange={handleInputChange}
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
                                            Admin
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
                                >
                                    <input
                                        type="radio"
                                        name="role"
                                        value="user"
                                        checked={data.role === 'user'}
                                        onChange={handleInputChange}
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
                                disabled={isProcessing}
                                className={`flex items-center rounded-xl px-6 py-3 font-medium transition-colors duration-200 ${
                                    isProcessing
                                        ? 'bg-surfaceContainer text-onSurface/50'
                                        : 'hover:bg-primary-600 bg-primary text-surfaceContainer'
                                }`}
                            >
                                <FiCheck className="mr-2" />
                                {isProcessing ? 'Creating...' : 'Create User'}
                            </button>
                        </div>
                    </div>
                </div>
            </DialogPanel>
        </BaseModal>
    );
}
