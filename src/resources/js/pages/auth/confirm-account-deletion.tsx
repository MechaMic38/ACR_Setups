import type { FormEventHandler } from 'react';

import * as webMainRoutes from '@/routes';
import { Head, Link, useForm } from '@inertiajs/react';
import { FiAlertTriangle } from 'react-icons/fi';

import * as webAccountDeletionRoutes from '@/routes/account-deletion';

import AuthLayout from '@/layouts/auth-layout';

import Button from '@/components/ui/button';

interface ConfirmAccountDeletionProps {
    token: string;
    email: string | null;
    isValid: boolean;
    status?: string;
}

export default function ConfirmAccountDeletion({
    token,
    email,
    isValid,
    status,
}: ConfirmAccountDeletionProps) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (event) => {
        event.preventDefault();

        post(webAccountDeletionRoutes.confirm.url(token));
    };

    return (
        <AuthLayout>
            <Head title="Confirm Account Deletion" />

            {isValid ? (
                <>
                    <div className="mb-5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                        <div className="mb-3 flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-error/10 text-error">
                                <FiAlertTriangle className="text-xl" />
                            </div>
                            <h1 className="text-lg font-semibold text-onSurface">
                                Confirm account deletion
                            </h1>
                        </div>
                        We received a request to permanently delete the ACR
                        Setups account associated with this email address:
                    </div>

                    <div className="mb-5 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer px-4 py-3 text-sm font-semibold break-all text-onSurface">
                        {email}
                    </div>

                    <div className="mb-5 rounded-xl border border-error/20 bg-error/5 p-4 text-sm leading-relaxed text-onSurface/80">
                        <strong className="text-error">
                            This action cannot be undone.
                        </strong>{' '}
                        Your account and the data managed by ACR Setups for it
                        will be deleted. Make sure you have saved anything you
                        want to keep before continuing.
                    </div>

                    <p className="mb-5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                        This confirmation link expires after 30 minutes and can
                        only be used once. Opening this page has not deleted
                        your account.
                    </p>

                    <form onSubmit={submit}>
                        <Button
                            className="w-full uppercase"
                            type="submit"
                            variant="danger"
                            appearance="solid"
                            size="lg"
                            disabled={processing}
                        >
                            {processing
                                ? 'Deleting account...'
                                : 'Permanently Delete My Account'}
                        </Button>
                    </form>
                </>
            ) : (
                <>
                    <div className="mb-5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                        <h1 className="mb-2 text-lg font-semibold text-onSurface">
                            This deletion link is no longer valid
                        </h1>

                        {status === 'account-deletion-invalid'
                            ? 'The link may have expired, already been used, or your account may no longer be eligible for email-based deletion. Your account has not been deleted by opening this page.'
                            : 'This link may have expired, already been used, or been replaced by a newer request. Your account has not been deleted by opening this page.'}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-4">
                        <Link
                            href={webMainRoutes.login.url()}
                            className="text-sm text-gray-600 underline hover:text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none dark:text-gray-400 dark:hover:text-gray-100 dark:focus:ring-offset-gray-800"
                        >
                            Return to sign in
                        </Link>
                    </div>
                </>
            )}
        </AuthLayout>
    );
}
