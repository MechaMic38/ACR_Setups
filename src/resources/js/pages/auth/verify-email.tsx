import { FormEventHandler } from 'react';

import * as webMainRoutes from '@/routes';
import { Head, Link, useForm } from '@inertiajs/react';

import * as webVerificationRoutes from '@/routes/verification';

import AuthLayout from '@/layouts/auth-layout';

import Button from '@/components/ui/button';

export interface VerifyEmailProps {
    status?: string;
}

export default function VerifyEmail({ status }: VerifyEmailProps) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(webVerificationRoutes.send.url());
    };

    return (
        <AuthLayout>
            <Head title="Email Verification" />

            <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                Thanks for signing up! Before getting started, could you verify
                your email address by clicking on the link we just emailed to
                you? If you didn't receive the email, we will gladly send you
                another.
            </div>

            {status === 'verification-link-sent' && (
                <div className="mb-4 text-sm font-medium text-success">
                    A new verification link has been sent to the email address
                    you provided during registration.
                </div>
            )}

            <form onSubmit={submit}>
                <div className="mt-4 flex items-center justify-between">
                    <Button
                        className="w-full uppercase"
                        type="submit"
                        variant="primary"
                        appearance="solid"
                        size="lg"
                        disabled={processing}
                    >
                        Resend Verification Email
                    </Button>

                    <Link
                        href={webMainRoutes.logout()}
                        method="post"
                        as="button"
                        className="rounded-md text-sm text-gray-600 underline hover:text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none dark:text-gray-400 dark:hover:text-gray-100 dark:focus:ring-offset-gray-800"
                    >
                        Log Out
                    </Link>
                </div>
            </form>
        </AuthLayout>
    );
}
