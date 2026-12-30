import { FormEventHandler } from 'react';

import { Transition } from '@headlessui/react';
import { FiCheck } from 'react-icons/fi';

import * as apiProfilePasswordRoutes from '@/routes/api/profile/password';

import useAxiosForm from '@/hooks/use-axios-form';

import InputError from '@/components/form/input-error';
import InputLabel from '@/components/form/input-label';
import TextInput from '@/components/form/text-input';
import Button from '@/components/ui/button';

interface UpdatePasswordFormData {
    current_password: string;
    password: string;
    password_confirmation: string;
}

export interface UpdatePasswordFormProps {
    className?: string;
}

export default function UpdatePasswordForm({
    className = '',
}: UpdatePasswordFormProps) {
    const {
        data,
        setData,
        errors,
        reset,
        isProcessing,
        isRecentlySuccessful,
        patch,
    } = useAxiosForm<{}, UpdatePasswordFormData>({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        patch(apiProfilePasswordRoutes.update.url(), {
            onSuccess: () => reset(),
            onError: (error) => {
                if (error.response?.status === 422) {
                    if (errors.password) {
                        reset('password', 'password_confirmation');
                    }
                    if (errors.current_password) {
                        reset('current_password');
                    }
                }
            },
        });
    };

    return (
        <div className={className}>
            <p className="mb-6 text-onSurface/70">
                Ensure your account is using a long, random password to stay
                secure.
            </p>

            <form onSubmit={updatePassword} className="space-y-6">
                <div>
                    <InputLabel
                        htmlFor="current_password"
                        value="Current Password"
                        className="mb-2 text-onSurface/70"
                    />
                    <TextInput
                        value={data.current_password}
                        onChange={(e) =>
                            setData('current_password', e.target.value)
                        }
                        type="password"
                        className="w-full"
                        error={errors.current_password}
                    />
                    <InputError
                        message={errors.current_password}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel
                        htmlFor="password"
                        value="New Password"
                        className="mb-2 text-onSurface/70"
                    />
                    <TextInput
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        type="password"
                        className="w-full"
                        error={errors.password}
                    />
                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirm Password"
                        className="mb-2 text-onSurface/70"
                    />
                    <TextInput
                        value={data.password_confirmation}
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        type="password"
                        className="w-full"
                        error={errors.password_confirmation}
                    />
                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                <div className="flex items-center gap-4">
                    <Button
                        className="px-6 py-3"
                        type="submit"
                        variant="primary"
                        appearance="solid"
                        size="lg"
                        disabled={isProcessing}
                    >
                        {isProcessing ? 'Updating...' : 'Update Password'}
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
                                Password updated
                            </span>
                        </div>
                    </Transition>
                </div>
            </form>
        </div>
    );
}
