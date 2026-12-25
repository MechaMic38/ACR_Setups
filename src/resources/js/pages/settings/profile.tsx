import type { ReactNode } from 'react';

import { Head, usePage } from '@inertiajs/react';
import { FiShield, FiTrash2, FiUser } from 'react-icons/fi';

import { PageProps } from '@/types';

import AdminLayout from '@/layouts/admin-layout';
import UserLayout from '@/layouts/user-layout';

import DeleteUserForm from './partials/delete-user-form';
import UpdatePasswordForm from './partials/update-password-form';
import UpdateProfileInformationForm from './partials/update-profile-information-form';
import ProfileSettingsHero from '@/components/ui/heroes/profile-settings-hero';

type SectionTone = 'primary' | 'secondary' | 'danger';

interface SettingsSectionProps {
    icon: ReactNode;
    title: string;
    description: string;
    tone?: SectionTone;
    children: ReactNode;
}

const sectionStyles: Record<SectionTone, string> = {
    primary: 'bg-primary/10 text-primary',
    secondary: 'bg-secondary/10 text-secondary',
    danger: 'bg-error/10 text-error',
};

function SettingsSection({
    icon,
    title,
    description,
    tone = 'primary',
    children,
}: SettingsSectionProps) {
    return (
        <section
            className={`rounded-2xl border bg-surfaceContainer p-5 shadow-sm shadow-black/5 sm:p-7 ${
                tone === 'danger'
                    ? 'border-error/20'
                    : 'border-surfaceContainerHigh'
            }`}
        >
            {/* Section Heading */}
            <div className="mb-6 flex items-start gap-4">
                <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${sectionStyles[tone]}`}
                >
                    {icon}
                </div>

                <div>
                    <h2 className="text-lg font-bold text-onSurface sm:text-xl">
                        {title}
                    </h2>

                    <p className="mt-1 text-sm leading-relaxed text-onSurface/50">
                        {description}
                    </p>
                </div>
            </div>

            {children}
        </section>
    );
}

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    const user = usePage().props.auth.user;

    const Layout = user.role === 'admin' ? AdminLayout : UserLayout;

    return (
        <Layout>
            <Head title="Profile Settings" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    {/* Page Hero */}
                    <ProfileSettingsHero />

                    {/* Settings Sections */}
                    <div className="space-y-6">
                        <SettingsSection
                            icon={<FiUser className="text-xl" />}
                            title="Profile Information"
                            description="Manage the personal information associated with your account."
                        >
                            <UpdateProfileInformationForm
                                mustVerifyEmail={mustVerifyEmail}
                                status={status}
                            />
                        </SettingsSection>

                        <SettingsSection
                            icon={<FiShield className="text-xl" />}
                            title="Update Password"
                            description="Keep your account secure by maintaining your password."
                            tone="secondary"
                        >
                            <UpdatePasswordForm />
                        </SettingsSection>

                        <SettingsSection
                            icon={<FiTrash2 className="text-xl" />}
                            title="Delete Account"
                            description="Permanently remove your account. Please review this decision carefully."
                            tone="danger"
                        >
                            <DeleteUserForm />
                        </SettingsSection>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
