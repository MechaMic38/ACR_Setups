import { FormEventHandler } from 'react';

import * as webMainRoutes from '@/routes';
import { Field } from '@headlessui/react';
import { Head, Link, useForm } from '@inertiajs/react';
import { FiAlertCircle, FiLock, FiMail } from 'react-icons/fi';

import * as webLoginRoutes from '@/routes/login';
import * as webPasswordRoutes from '@/routes/password';

import AuthLayout from '@/layouts/auth-layout';

import GoogleAuthButton from '@/components/auth/google-auth-button';
import Checkbox from '@/components/form/checkbox';
import InputError from '@/components/form/input-error';
import InputLabel from '@/components/form/input-label';
import TextInput from '@/components/form/text-input';
import Button from '@/components/ui/button';

export interface LoginProps {
    status: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(webLoginRoutes.store.url(), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout
            header={
                <>
                    <h1 className="mt-4 text-2xl font-bold text-onSurface">
                        Welcome Back
                    </h1>
                    <p className="mt-2 text-onSurface/70">
                        Sign in to your account
                    </p>
                </>
            }
        >
            <Head title="Log in" />

            {/* Status Message */}
            {status && (
                <div className="mb-6 flex items-center rounded-xl border border-successContainer bg-successContainer/10 px-4 py-3 text-onSuccessContainer">
                    <FiAlertCircle className="mr-2" />
                    <span className="text-sm">{status}</span>
                </div>
            )}

            {/* Google Authentication */}
            <div className="mb-6 space-y-6">
                <GoogleAuthButton />

                {/* Divider */}
                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-onSurface/15" />

                    <span className="text-xs font-medium tracking-wider text-onSurface/50 uppercase">
                        Or continue with email
                    </span>

                    <div className="h-px flex-1 bg-onSurface/15" />
                </div>
            </div>

            <form onSubmit={submit} className="space-y-6">
                {/* Email Field */}
                <Field>
                    <InputLabel
                        htmlFor="email"
                        value="Email Address"
                        className="mb-2 block text-sm font-medium text-onSurface/70"
                    />
                    <TextInput
                        type="email"
                        name="email"
                        placeholder="Enter your email address"
                        required
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        error={errors.email}
                        icon={<FiMail className="h-5 w-5 text-onSurface/50" />}
                    />
                    <InputError message={errors.email} className="mt-2" />
                </Field>

                {/* Password Field */}
                <Field>
                    <InputLabel
                        htmlFor="password"
                        value="Password"
                        className="mb-2 block text-sm font-medium text-onSurface/70"
                    />
                    <TextInput
                        type="password"
                        name="password"
                        placeholder="Enter your password"
                        required
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        error={errors.password}
                        icon={<FiLock className="h-5 w-5 text-onSurface/50" />}
                    />
                    <InputError message={errors.password} className="mt-2" />
                </Field>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between">
                    <label className="flex items-center">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) =>
                                setData('remember', e.target.checked)
                            }
                        />
                        <span className="ms-2 text-sm text-onSurface/80">
                            Remember me
                        </span>
                    </label>

                    {canResetPassword && (
                        <Link
                            href={webPasswordRoutes.request()}
                            className="hover:text-primary-600 text-sm text-primary transition-colors duration-200"
                        >
                            Forgot password?
                        </Link>
                    )}
                </div>

                {/* Submit Button */}
                <div className="mt-6">
                    <Button
                        className="w-full uppercase"
                        type="submit"
                        variant="primary"
                        appearance="solid"
                        size="lg"
                        disabled={processing}
                    >
                        {processing ? (
                            <div className="flex items-center">
                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-current"></div>
                                Signing in...
                            </div>
                        ) : (
                            'Sign in'
                        )}
                    </Button>
                </div>

                {/* Error Summary */}
                {(errors.email || errors.password) && (
                    <div className="rounded-xl border border-errorContainer bg-errorContainer/10 px-4 py-3 text-onErrorContainer">
                        <div className="flex items-center">
                            <FiAlertCircle className="mr-2" />
                            <span className="text-sm">
                                Please check your credentials and try again.
                            </span>
                        </div>
                    </div>
                )}
            </form>

            {/* Sign Up Link */}
            <div className="mt-8 text-center">
                <p className="text-sm text-onSurface/70">
                    Don't have an account?{' '}
                    <Link
                        href={webMainRoutes.register()}
                        className="hover:text-primary-600 font-medium text-primary transition-colors duration-200"
                    >
                        Sign up
                    </Link>
                </p>
            </div>
        </AuthLayout>
    );
}
