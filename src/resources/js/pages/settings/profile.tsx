import { Head, usePage } from '@inertiajs/react';
import { FiShield, FiTrash2, FiUser } from 'react-icons/fi';

import { PageProps } from '@/types';

import AdminLayout from '@/layouts/admin-layout';
import UserLayout from '@/layouts/user-layout';

import DeleteUserForm from './partials/delete-user-form';
import UpdatePasswordForm from './partials/update-password-form';
import UpdateProfileInformationForm from './partials/update-profile-information-form';

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    // Determine which layout to use based on user role
    const user = usePage().props.auth.user;

    const Layout = user.role === 'admin' ? AdminLayout : UserLayout;

    return (
        <Layout>
            <Head title="Profile Settings" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-onSurface">
                            Profile Settings
                        </h1>
                        <p className="mt-2 text-onSurface/70">
                            Manage your account settings and preferences
                        </p>
                    </div>

                    <div className="space-y-6">
                        {/* Profile Information Card */}
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="mb-6 flex items-center">
                                <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                    <FiUser className="text-lg text-primary" />
                                </div>
                                <h2 className="text-xl font-semibold text-onSurface">
                                    Profile Information
                                </h2>
                            </div>
                            <UpdateProfileInformationForm
                                mustVerifyEmail={mustVerifyEmail}
                                status={status}
                            />
                        </div>

                        {/* Password Update Card */}
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="mb-6 flex items-center">
                                <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-full bg-secondary/10">
                                    <FiShield className="text-lg text-secondary" />
                                </div>
                                <h2 className="text-xl font-semibold text-onSurface">
                                    Update Password
                                </h2>
                            </div>
                            <UpdatePasswordForm />
                        </div>

                        {/* Delete Account Card */}
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="mb-6 flex items-center">
                                <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-full bg-error/10">
                                    <FiTrash2 className="text-lg text-error" />
                                </div>
                                <h2 className="text-xl font-semibold text-onSurface">
                                    Delete Account
                                </h2>
                            </div>
                            <DeleteUserForm />
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
