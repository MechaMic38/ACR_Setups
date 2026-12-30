import { FormEventHandler } from 'react';

import { Head, useForm } from '@inertiajs/react';

import * as webPasswordConfirmRoutes from '@/routes/password/confirm';

import AuthLayout from '@/layouts/auth-layout';

import InputError from '@/components/form/input-error';
import InputLabel from '@/components/form/input-label';
import TextInput from '@/components/form/text-input';
import Button from '@/components/ui/button';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(webPasswordConfirmRoutes.store.url(), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout>
            <Head title="Confirm Password" />

            <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                This is a secure area of the application. Please confirm your
                password before continuing.
            </div>

            <form onSubmit={submit}>
                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Password" />

                    <TextInput
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        onChange={(e) => setData('password', e.target.value)}
                        error={errors.password}
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4 flex items-center justify-end">
                    <Button
                        className="w-full uppercase"
                        type="submit"
                        variant="primary"
                        appearance="solid"
                        size="lg"
                        disabled={processing}
                    >
                        Confirm
                    </Button>
                </div>
            </form>
        </AuthLayout>
    );
}
