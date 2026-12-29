import { FiUser } from 'react-icons/fi';

import type { PageProps } from '@/types';

import SettingsPageLayout from '@/components/settings/settings-page-layout';
import SettingsSection from '@/components/settings/settings-section';
import UpdateProfileInformationForm from './partials/update-profile-information-form';

interface ProfilePageProps {
    mustVerifyEmail: boolean;
    status?: string;
    emailVerified: boolean;
    pendingEmail: string | null;
}

export default function Profile({
    mustVerifyEmail,
    status,
    emailVerified,
    pendingEmail,
}: PageProps<ProfilePageProps>) {
    return (
        <SettingsPageLayout
            activeTab="profile"
            title="Profile"
            description="Manage the public and contact information associated with your ACR Setups account."
        >
            <SettingsSection
                icon={<FiUser className="text-xl" />}
                title="Profile Information"
                description="Update your username and the email address associated with your account."
            >
                <UpdateProfileInformationForm
                    mustVerifyEmail={mustVerifyEmail}
                    status={status}
                    emailVerified={emailVerified}
                    pendingEmail={pendingEmail}
                />
            </SettingsSection>
        </SettingsPageLayout>
    );
}
