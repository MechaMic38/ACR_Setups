import type { FormEventHandler } from 'react';

import * as webMainRoutes from '@/routes';
import { Head, Link, useForm } from '@inertiajs/react';

import * as webEmailChangeRoutes from '@/routes/email-change';

import AuthLayout from '@/layouts/auth-layout';

import Button from '@/components/ui/button';
import LinkButton from '@/components/ui/link-button';

interface ConfirmEmailChangeProps {
    token: string;
    pendingEmail: string | null;
    isValid: boolean;
    status?: string;
}

export default function ConfirmEmailChange({
    token,
    pendingEmail,
    isValid,
    status,
}: ConfirmEmailChangeProps) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (event) => {
        event.preventDefault();

        post(webEmailChangeRoutes.confirm.url(token));
    };

    return (
        <AuthLayout>
            <Head title="Confirm Email Change" />

            {isValid ? (
                <>
                    <div className="mb-4 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                        <h1 className="mb-2 text-lg font-semibold text-onSurface">
                            Confirm your new email address
                        </h1>
                        We received a request to change the email address
                        associated with your ACR Setups account. Please confirm
                        that you want to use the following address:
                    </div>

                    <div className="mb-4 rounded-xl border border-surfaceContainerHigh bg-surface px-4 py-3 text-sm font-semibold break-all text-onSurface">
                        {pendingEmail}
                    </div>

                    <p className="mb-4 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                        Your current email address will remain active until you
                        confirm this change. This link can only be used once and
                        expires after 30 minutes.
                    </p>

                    <form onSubmit={submit}>
                        <div className="mt-4 flex items-center justify-between gap-4">
                            <Button
                                type="submit"
                                variant="primary"
                                appearance="solid"
                                size="lg"
                                disabled={processing}
                            >
                                {processing
                                    ? 'Confirming...'
                                    : 'Confirm Email Change'}
                            </Button>

                            <LinkButton
                                href={webMainRoutes.logout()}
                                method="post"
                                as="button"
                                variant="secondary"
                                appearance="ghost"
                                size="lg"
                            >
                                Log Out
                            </LinkButton>
                        </div>
                    </form>
                </>
            ) : (
                <>
                    <div className="mb-4 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                        <h1 className="mb-2 text-lg font-semibold text-onSurface">
                            This verification link is no longer valid
                        </h1>

                        {status === 'email-change-unavailable'
                            ? 'That email address is no longer available. Your current email address has not been changed. Sign in and request a different address from Profile settings.'
                            : 'This link may have expired, already been used, or been replaced by a newer email-change request. Your current email address has not been changed.'}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-4">
                        <LinkButton
                            href={webMainRoutes.login.url()}
                            variant="secondary"
                            appearance="ghost"
                            size="lg"
                            className='underline'
                        >
                            Return to sign in
                        </LinkButton>

                        <LinkButton
                            href={webMainRoutes.logout()}
                            method="post"
                            as="button"
                            variant="secondary"
                            appearance="ghost"
                            size="lg"
                            className='underline'
                        >
                            Log Out
                        </LinkButton>
                    </div>
                </>
            )}
        </AuthLayout>
    );
}
