import { FormEventHandler, useState } from 'react';

import { Transition } from '@headlessui/react';
import { Link, usePage } from '@inertiajs/react';
import { FiCheck } from 'react-icons/fi';

import type { User } from '@/types';

import * as apiProfileRoutes from '@/routes/api/profile';
import * as webVerificationRoutes from '@/routes/verification';

import useAxiosForm from '@/hooks/use-axios-form';

import InputError from '@/components/form/input-error';
import InputLabel from '@/components/form/input-label';
import TextInput from '@/components/form/text-input';
import Button from '@/components/ui/button';

interface UpdateProfileInformationFormData {
    username: string;
    email: string;
}

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    emailVerified,
    className = '',
}: {
    mustVerifyEmail: boolean;
    status?: string;
    emailVerified: boolean;
    className?: string;
}) {
    const user = usePage().props.auth.user;
    const [emailVerificationPending, setEmailVerificationPending] =
        useState(!emailVerified);

    const {
        data,
        setData,
        patch,
        errors,
        reset,
        isProcessing,
        isRecentlySuccessful,
    } = useAxiosForm<User, UpdateProfileInformationFormData>({
        username: user.username,
        email: user.email,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        patch(apiProfileRoutes.update.url(), {
            onSuccess: () => {
                if (
                    data.email.trim().toLowerCase() !== user.email.toLowerCase()
                ) {
                    setEmailVerificationPending(true);
                }
            },
            onError: (error) => {
                if (error.response?.status === 422) {
                    if (errors.username) reset('username');
                    if (errors.email) reset('email');
                }
            },
        });
    };

    return (
        <div className={className}>
            <p className="mb-6 text-onSurface/70">
                Update your username and the email address associated with your
                account. Changing your email requires verifying the new address
                again.
            </p>

            <form onSubmit={submit} className="space-y-6">
                <div>
                    <InputLabel
                        htmlFor="username"
                        value="Username"
                        className="mb-2 text-onSurface/70"
                    />
                    <TextInput
                        name="username"
                        className="w-full"
                        value={data.username}
                        onChange={(e) => setData('username', e.target.value)}
                        required
                        error={errors.username}
                    />
                    <InputError className="mt-2" message={errors.username} />
                </div>

                <div>
                    <InputLabel
                        htmlFor="email"
                        value="Email"
                        className="mb-2 text-onSurface/70"
                    />
                    <TextInput
                        name="email"
                        type="email"
                        className="w-full"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        error={errors.email}
                    />
                    <InputError className="mt-2" message={errors.email} />
                </div>

                {mustVerifyEmail && emailVerificationPending && (
                    <div className="rounded-xl bg-surfaceContainerHigh/70 p-4">
                        <p className="text-sm leading-relaxed text-onSurface/75">
                            Your email address must be verified to receive
                            account notifications and use password recovery.
                            Your current address needs verification.{' '}
                            <Link
                                href={webVerificationRoutes.send.url()}
                                method="post"
                                as="button"
                                className="font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
                            >
                                Resend the verification email
                            </Link>
                            .
                        </p>

                        {status === 'verification-link-sent' && (
                            <p className="mt-2 text-sm font-medium text-green-500">
                                A new verification link has been sent to your
                                email address.
                            </p>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-4">
                    <Button
                        className="px-6 py-3"
                        type="submit"
                        variant="primary"
                        appearance="solid"
                        size="lg"
                        disabled={isProcessing}
                    >
                        {isProcessing ? 'Saving...' : 'Save Changes'}
                    </Button>

                    <Transition
                        show={isRecentlySuccessful}
                        enter="transition-opacity duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="transition-opacity duration-300"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="flex items-center text-green-500">
                            <FiCheck className="mr-2" />
                            <span className="text-sm font-medium">
                                Saved successfully
                            </span>
                        </div>
                    </Transition>
                </div>
            </form>
        </div>
    );
}
