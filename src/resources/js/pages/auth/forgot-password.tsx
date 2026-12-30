import { FormEventHandler } from 'react';

import { Head, useForm } from '@inertiajs/react';

import * as webPasswordRoutes from '@/routes/password';

import AuthLayout from '@/layouts/auth-layout';

import InputError from '@/components/form/input-error';
import TextInput from '@/components/form/text-input';
import Button from '@/components/ui/button';

export interface ForgotPasswordProps {
    status?: string;
}

export default function ForgotPassword({ status }: ForgotPasswordProps) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(webPasswordRoutes.email.url());
    };

    return (
        <AuthLayout>
            <Head title="Forgot Password" />

            <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                Forgot your password? No problem. Just let us know your email
                address and we will email you a password reset link that will
                allow you to choose a new one.
            </div>

            {status && (
                <div className="mb-4 text-sm font-medium text-success">
                    {status}
                </div>
            )}

            <form onSubmit={submit}>
                <TextInput
                    type="email"
                    name="email"
                    placeholder="user@example.com"
                    value={data.email}
                    className="mt-1 block w-full"
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
                />

                <InputError message={errors.email} className="mt-2" />

                <div className="mt-4 flex items-center justify-end">
                    <Button
                        className="w-full uppercase"
                        type="submit"
                        variant="primary"
                        appearance="solid"
                        size="lg"
                        disabled={processing}
                    >
                        Email Password Reset Link
                    </Button>
                </div>
            </form>
        </AuthLayout>
    );
}
