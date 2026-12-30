import { FormEventHandler, useEffect, useState } from 'react';

import { Transition } from '@headlessui/react';
import { Link, usePage } from '@inertiajs/react';
import { FiCheck, FiClock, FiMail } from 'react-icons/fi';

import type { User } from '@/types/catalog';

import * as webSettingsProfileEmailRoutes from '@/routes/settings/profile/email';
import * as webVerificationRoutes from '@/routes/verification';

import * as apiProfileRoutes from '@/routes/api/profile';

import useAxiosForm from '@/hooks/use-axios-form';

import InputError from '@/components/form/input-error';
import InputLabel from '@/components/form/input-label';
import TextInput from '@/components/form/text-input';
import Button from '@/components/ui/button';

interface UpdateProfileInformationFormData {
    username: string;
    email: string;
}

export interface UpdateProfileInformationFormProps {
    mustVerifyEmail: boolean;
    status?: string;
    emailVerified: boolean;
    pendingEmail: string | null;
    className?: string;
}

export default function UpdateProfileInformationForm({
    mustVerifyEmail,
    status,
    emailVerified,
    pendingEmail,
    className = '',
}: UpdateProfileInformationFormProps) {
    const user = usePage().props.auth.user;
    const [activePendingEmail, setActivePendingEmail] = useState(pendingEmail);
    const [emailChangeNotice, setEmailChangeNotice] = useState<string | null>(
        null,
    );

    useEffect(() => {
        setActivePendingEmail(pendingEmail);
    }, [pendingEmail]);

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

    const submit: FormEventHandler = (event) => {
        event.preventDefault();

        const requestedEmail = data.email.trim().toLowerCase();

        patch(apiProfileRoutes.update.url(), {
            onSuccess: () => {
                if (requestedEmail !== user.email.toLowerCase()) {
                    setActivePendingEmail(requestedEmail);
                    setEmailChangeNotice(
                        `A verification link has been sent to ${requestedEmail}. Your current email address will remain active until you confirm the new one.`,
                    );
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
                account. A new email address only becomes active after you
                verify it.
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
                        onChange={(event) =>
                            setData('username', event.target.value)
                        }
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
                        onChange={(event) =>
                            setData('email', event.target.value)
                        }
                        required
                        error={errors.email}
                    />
                    <InputError className="mt-2" message={errors.email} />
                </div>

                {mustVerifyEmail && !emailVerified && (
                    <div className="rounded-xl bg-surfaceContainerHigh/70 p-4">
                        <p className="text-sm leading-relaxed text-onSurface/75">
                            Your current email address has not been verified.{' '}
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
                            <p className="mt-2 text-sm font-medium text-success">
                                A new verification link has been sent to your
                                current email address.
                            </p>
                        )}
                    </div>
                )}

                {status === 'email-change-verified' && (
                    <div className="rounded-xl bg-success/10 p-4 text-sm text-success">
                        Your new email address has been verified and is now
                        associated with your account.
                    </div>
                )}

                {status === 'email-change-cancelled' && !activePendingEmail && (
                    <div className="rounded-xl bg-surfaceContainerHigh/70 p-4 text-sm text-onSurface/70">
                        The pending email change was cancelled. Your current
                        email address remains unchanged.
                    </div>
                )}

                {activePendingEmail && (
                    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                        <div className="flex items-start gap-3">
                            <FiClock className="mt-0.5 shrink-0 text-primary" />
                            <div className="min-w-0 flex-1">
                                <p className="font-semibold text-onSurface">
                                    Email change awaiting verification
                                </p>
                                <p className="mt-1 text-sm break-all text-onSurface/70">
                                    We sent a verification link to{' '}
                                    <span className="font-semibold text-onSurface">
                                        {activePendingEmail}
                                    </span>
                                    . Your current email address is still
                                    active.
                                </p>

                                {emailChangeNotice && (
                                    <p className="mt-2 text-sm text-success">
                                        {emailChangeNotice}
                                    </p>
                                )}

                                {status === 'email-change-link-sent' && (
                                    <p className="mt-2 text-sm text-success">
                                        A new verification link has been sent.
                                    </p>
                                )}

                                <div className="mt-4 flex flex-wrap gap-4">
                                    <Link
                                        href={webSettingsProfileEmailRoutes.resend.url()}
                                        method="post"
                                        as="button"
                                        className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-primary underline underline-offset-2 hover:text-primary/80"
                                    >
                                        <FiMail />
                                        Resend verification email
                                    </Link>
                                    <Link
                                        href={webSettingsProfileEmailRoutes.cancel.url()}
                                        method="delete"
                                        as="button"
                                        className="cursor-pointer text-sm font-semibold text-error underline underline-offset-2 hover:text-error/80"
                                    >
                                        Cancel request
                                    </Link>
                                </div>
                            </div>
                        </div>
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
                        <div className="flex items-center text-success">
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
