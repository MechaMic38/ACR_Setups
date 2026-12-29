import { FiAlertTriangle } from 'react-icons/fi';

import type { PageProps } from '@/types';

import SettingsPageLayout from '@/components/settings/settings-page-layout';
import SettingsSection from '@/components/settings/settings-section';

import DeleteUserForm from './partials/delete-user-form';

interface AccountPageProps {
    hasPassword: boolean;
}

export default function Account({ hasPassword }: PageProps<AccountPageProps>) {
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
                ) : (
                    <p className="rounded-xl border border-error/20 bg-error/5 p-4 text-sm leading-relaxed text-onSurface/75">
                        Account deletion currently uses password confirmation.
                        Because this account does not have a local password,
                        deletion must remain unavailable until the email-based
                        confirmation flow is implemented.
                    </p>
                )}
            </SettingsSection>
        </SettingsPageLayout>
    );
}
