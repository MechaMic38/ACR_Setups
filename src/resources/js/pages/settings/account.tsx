import { Link } from '@inertiajs/react';
import { FiAlertTriangle } from 'react-icons/fi';

import type { PageProps } from '@/types';

import SettingsPageLayout from '@/components/settings/settings-page-layout';
import SettingsSection from '@/components/settings/settings-section';

import DeleteUserForm from './partials/delete-user-form';
import RequestAccountDeletionForm from './partials/request-account-deletion-form';

interface AccountPageProps {
    hasPassword: boolean;
    hasVerifiedEmail: boolean;
    email: string;
    hasPendingDeletionRequest: boolean;
    status?: string;
}

export default function Account({
    hasPassword,
    hasVerifiedEmail,
    email,
    hasPendingDeletionRequest,
    status,
}: PageProps<AccountPageProps>) {
    return (
        <SettingsPageLayout
            activeTab="account"
            title="Account"
            description="Manage your ACR Setups account and its lifecycle."
        >
            <SettingsSection
                icon={<FiAlertTriangle className="text-xl" />}
                title="Delete Account"
                description="Permanently remove your account and the data associated with it."
                tone="danger"
            >
                {hasPassword ? (
                    <DeleteUserForm />
                ) : hasVerifiedEmail ? (
                    <RequestAccountDeletionForm
                        email={email}
                        hasPendingRequest={hasPendingDeletionRequest}
                        status={status}
                    />
                ) : (
                    <div className="space-y-3">
                        <p className="rounded-xl border border-error/20 bg-error/5 p-4 text-sm leading-relaxed text-onSurface/75">
                            You need to verify your email address before you can
                            request account deletion. This allows us to confirm
                            that you control the address associated with this
                            account.
                        </p>
                        <Link
                            href="/email/verify"
                            className="text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
                        >
                            Verify email address
                        </Link>
                    </div>
                )}
            </SettingsSection>
        </SettingsPageLayout>
    );
}
