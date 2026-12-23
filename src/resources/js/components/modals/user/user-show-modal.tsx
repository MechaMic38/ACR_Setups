import { DialogPanel, DialogTitle } from '@headlessui/react';
import { FiMail, FiShield, FiUser, FiX } from 'react-icons/fi';

import { User } from '@/types';

import { USER_ROLES_MAP } from '@/constants';

import BaseModal from '../base-modal';

interface UserShowModalProps {
    isOpen: boolean;
    user: User | null;
    onClose: () => void;
}

export default function UserShowModal({
    isOpen,
    user,
    onClose,
}: UserShowModalProps) {
    if (!user) return null;

    const getRoleColor = (role: string) => {
        switch (role) {
            case 'admin':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'moderator':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            default:
                return 'bg-surfaceContainer text-onSurface border-surfaceContainerHigh';
        }
    };

    return (
        <BaseModal isOpen={isOpen} onClose={onClose}>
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
                                    User Details
                                </DialogTitle>
                                <p className="text-sm text-onSurface/70">
                                    View user information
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
                        {/* User Profile Card */}
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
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

                        {/* Email Information */}
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-secondaryContainer/20 p-2">
                                    <FiMail className="text-lg text-secondary" />
                                </div>
                                <div className="grow">
                                    <p className="mb-1 text-sm text-onSurface/70">
                                        Email Address
                                    </p>
                                    <p className="font-medium text-onSurface">
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Role Information */}
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-300 hover:border-primary/30">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-tertiaryContainer/20 p-2">
                                    <FiShield className="text-lg text-tertiary" />
                                </div>
                                <div className="grow">
                                    <p className="mb-1 text-sm text-onSurface/70">
                                        User Role
                                    </p>
                                    <span
                                        className={`rounded-full border px-4 py-2 text-sm font-medium ${getRoleColor(
                                            user.role,
                                        )}`}
                                    >
                                        {USER_ROLES_MAP[
                                            user.role as keyof typeof USER_ROLES_MAP
                                        ]?.text || user.role}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Section */}
                    <div className="p-6 pt-0">
                        <button
                            onClick={onClose}
                            className="w-full rounded-xl bg-surfaceContainer px-6 py-3 text-center font-medium text-onSurface transition-colors duration-200 hover:bg-surfaceContainerHigh"
                        >
                            Close Details
                        </button>
                    </div>
                </div>
            </DialogPanel>
        </BaseModal>
    );
}
