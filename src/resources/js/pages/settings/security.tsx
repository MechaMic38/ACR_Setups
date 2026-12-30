import { FcGoogle } from 'react-icons/fc';
import { FiKey, FiShield } from 'react-icons/fi';

import SettingsPageLayout from '@/layouts/settings-page-layout';

import SettingsSection from '@/components/settings/settings-section';

import UpdatePasswordForm from './partials/update-password-form';

interface SecurityPageProps {
    hasPassword: boolean;
    hasGoogle: boolean;
    emailVerified: boolean;
}

function MethodStatus({ connected }: { connected: boolean }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                connected
                    ? 'bg-success/10 text-success'
                    : 'bg-surfaceContainerHigh text-onSurface/55'
            }`}
        >
            {connected ? 'Connected' : 'Not set up'}
        </span>
    );
}

export default function Security({
    hasPassword,
    hasGoogle,
    emailVerified,
}: SecurityPageProps) {
    return (
        <SettingsPageLayout
            activeTab="security"
            title="Security"
            description="Manage how you sign in to ACR Setups and keep your account protected."
        >
            <SettingsSection
                icon={<FiShield className="text-xl" />}
                title="Sign-in Methods"
                description="Review the authentication methods currently connected to your account."
            >
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surfaceContainerHigh text-onSurface">
                            <FcGoogle className="text-xl" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold text-onSurface">
                                Google
                            </p>
                            <p className="mt-0.5 text-sm text-onSurface/50">
                                Sign in using your connected Google account.
                            </p>
                        </div>
                        <MethodStatus connected={hasGoogle} />
                    </div>

                    <div className="h-px bg-surfaceContainerHigh" />

                    <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surfaceContainerHigh text-onSurface">
                            <FiKey className="text-xl" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold text-onSurface">
                                Password
                            </p>
                            <p className="mt-0.5 text-sm text-onSurface/50">
                                Sign in using your email address and a password.
                            </p>
                        </div>
                        <MethodStatus connected={hasPassword} />
                    </div>
                </div>

                <p className="mt-5 rounded-xl bg-surfaceContainerHigh/60 p-4 text-sm leading-relaxed text-onSurface/60">
                    Your Google connection is independent of the email address
                    stored in your ACR Setups profile. Changing your profile
                    email does not change the Google account linked to this
                    account.
                </p>
            </SettingsSection>

            <SettingsSection
                icon={<FiKey className="text-xl" />}
                title={hasPassword ? 'Update Password' : 'Set a Password'}
                description={
                    hasPassword
                        ? 'Choose a strong, unique password and update it regularly.'
                        : 'Your account currently uses Google to sign in. You can also configure a password for direct sign-in.'
                }
                tone="secondary"
            >
                {hasPassword ? (
                    <>
                        <UpdatePasswordForm />
                        <p className="mt-5 text-sm text-onSurface/55">
                            Forgot your current password? Sign out and select
                            "Forgot password?" on the login page. We'll send a
                            reset link to your verified email address.
                        </p>
                    </>
                ) : emailVerified ? (
                    <div className="space-y-4">
                        <p className="text-sm leading-relaxed text-onSurface/65">
                            To configure a password, sign out and select "Forgot
                            password?" on the login page. We'll send a reset
                            link to your verified email address.
                        </p>
                    </div>
                ) : (
                    <div className="rounded-xl border border-secondary/20 bg-secondary/5 p-4">
                        <p className="text-sm leading-relaxed text-onSurface/75">
                            Verify your account email before setting a local
                            password. You can manage email verification from
                            your profile settings.
                        </p>
                    </div>
                )}
            </SettingsSection>
        </SettingsPageLayout>
    );
}
