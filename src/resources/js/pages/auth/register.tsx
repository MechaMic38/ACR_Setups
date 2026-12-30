import { FormEventHandler } from 'react';

import * as webMainRoutes from '@/routes';
import { Field } from '@headlessui/react';
import { Head, Link, useForm } from '@inertiajs/react';
import { FiAlertCircle, FiCheck, FiLock, FiMail, FiUser } from 'react-icons/fi';

import * as webRegisterRoutes from '@/routes/register';

import AuthLayout from '@/layouts/auth-layout';

import GoogleAuthButton from '@/components/auth/google-auth-button';
import InputError from '@/components/form/input-error';
import InputLabel from '@/components/form/input-label';
import TextInput from '@/components/form/text-input';
import Button from '@/components/ui/button';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(webRegisterRoutes.store.url(), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    // Password strength indicators
    const passwordStrength = {
        hasLength: data.password.length >= 8,
        hasUppercase: /[A-Z]/.test(data.password),
        hasLowercase: /[a-z]/.test(data.password),
        hasNumber: /[0-9]/.test(data.password),
        hasSpecial: /[^A-Za-z0-9]/.test(data.password),
    };

    const passwordStrengthScore =
        Object.values(passwordStrength).filter(Boolean).length;
    const passwordStrengthText = [
        'Very Weak',
        'Weak',
        'Fair',
        'Good',
        'Strong',
        'Very Strong',
    ][passwordStrengthScore];

    return (
        <AuthLayout
            header={
                <>
                    <h1 className="mt-4 text-2xl font-bold text-onSurface">
                        Create an Account
                    </h1>
                    <p className="mt-2 text-onSurface/70">
                        Please fill in the details below to create a new
                        account.
                    </p>
                </>
            }
        >
            <Head title="Register" />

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
                {/* Name Field */}
                <Field>
                    <InputLabel
                        htmlFor="name"
                        value="Full Name"
                        className="mb-2 block text-sm font-medium text-onSurface/70"
                    />
                    <TextInput
                        type="text"
                        name="name"
                        placeholder="Enter your full name"
                        required
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        error={errors.name}
                        icon={<FiUser className="h-5 w-5 text-onSurface/50" />}
                    />
                    <InputError message={errors.name} className="mt-2" />
                </Field>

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
                        placeholder="Create a strong password"
                        required
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        error={errors.password}
                        icon={<FiLock className="h-5 w-5 text-onSurface/50" />}
                    />

                    {/* Password Strength Indicator */}
                    {data.password && (
                        <div className="mt-3">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs text-onSurface/70">
                                    Password strength:{' '}
                                    <span
                                        className={`font-medium ${
                                            passwordStrengthScore >= 4
                                                ? 'text-green-500'
                                                : passwordStrengthScore >= 2
                                                  ? 'text-yellow-500'
                                                  : 'text-red-500'
                                        }`}
                                    >
                                        {passwordStrengthText}
                                    </span>
                                </span>
                                <div className="flex space-x-1">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <div
                                            key={i}
                                            className={`h-1 w-6 rounded-full ${
                                                i <= passwordStrengthScore
                                                    ? passwordStrengthScore >= 4
                                                        ? 'bg-green-500'
                                                        : passwordStrengthScore >=
                                                            2
                                                          ? 'bg-yellow-500'
                                                          : 'bg-red-500'
                                                    : 'bg-surfaceContainerHigh'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Password Requirements */}
                            <div className="space-y-1 text-xs text-onSurface/60">
                                <div
                                    className={`flex items-center ${
                                        passwordStrength.hasLength
                                            ? 'text-green-500'
                                            : ''
                                    }`}
                                >
                                    <FiCheck
                                        className={`mr-1 ${
                                            passwordStrength.hasLength
                                                ? ''
                                                : 'invisible'
                                        }`}
                                    />
                                    At least 8 characters
                                </div>
                                <div
                                    className={`flex items-center ${
                                        passwordStrength.hasUppercase
                                            ? 'text-green-500'
                                            : ''
                                    }`}
                                >
                                    <FiCheck
                                        className={`mr-1 ${
                                            passwordStrength.hasUppercase
                                                ? ''
                                                : 'invisible'
                                        }`}
                                    />
                                    Uppercase letter
                                </div>
                                <div
                                    className={`flex items-center ${
                                        passwordStrength.hasLowercase
                                            ? 'text-green-500'
                                            : ''
                                    }`}
                                >
                                    <FiCheck
                                        className={`mr-1 ${
                                            passwordStrength.hasLowercase
                                                ? ''
                                                : 'invisible'
                                        }`}
                                    />
                                    Lowercase letter
                                </div>
                                <div
                                    className={`flex items-center ${
                                        passwordStrength.hasNumber
                                            ? 'text-green-500'
                                            : ''
                                    }`}
                                >
                                    <FiCheck
                                        className={`mr-1 ${
                                            passwordStrength.hasNumber
                                                ? ''
                                                : 'invisible'
                                        }`}
                                    />
                                    Number
                                </div>
                                <div
                                    className={`flex items-center ${
                                        passwordStrength.hasSpecial
                                            ? 'text-green-500'
                                            : ''
                                    }`}
                                >
                                    <FiCheck
                                        className={`mr-1 ${
                                            passwordStrength.hasSpecial
                                                ? ''
                                                : 'invisible'
                                        }`}
                                    />
                                    Special character
                                </div>
                            </div>
                        </div>
                    )}

                    <InputError message={errors.password} className="mt-2" />
                </Field>

                {/* Confirm Password Field */}
                <Field>
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirm Password"
                        className="mb-2 block text-sm font-medium text-onSurface/70"
                    />
                    <TextInput
                        type="password"
                        name="password_confirmation"
                        placeholder="Confirm your password"
                        required
                        value={data.password_confirmation}
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        error={errors.password_confirmation}
                        icon={<FiLock className="h-5 w-5 text-onSurface/50" />}
                    />

                    {/* Password Match Indicator */}
                    {data.password_confirmation && (
                        <div className="mt-2">
                            <div
                                className={`flex items-center text-xs ${
                                    data.password === data.password_confirmation
                                        ? 'text-green-500'
                                        : 'text-red-500'
                                }`}
                            >
                                <FiCheck className="mr-1" />
                                {data.password === data.password_confirmation
                                    ? 'Passwords match'
                                    : 'Passwords do not match'}
                            </div>
                        </div>
                    )}

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </Field>

                {/* Submit Button */}
                <div className="mt-8">
                    <Button
                        className="w-full uppercase"
                        type="submit"
                        variant="primary"
                        appearance="solid"
                        size="lg"
                        disabled={
                            processing ||
                            data.password !== data.password_confirmation
                        }
                    >
                        {processing ? (
                            <div className="flex items-center">
                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-current"></div>
                                Creating account...
                            </div>
                        ) : (
                            'Create Account'
                        )}
                    </Button>
                </div>

                {/* Error Summary */}
                {(errors.name ||
                    errors.email ||
                    errors.password ||
                    errors.password_confirmation) && (
                    <div className="rounded-xl border border-errorContainer bg-errorContainer/10 px-4 py-3 text-onErrorContainer">
                        <div className="flex items-center">
                            <FiAlertCircle className="mr-2" />
                            <span className="text-sm">
                                Please check your information and try again.
                            </span>
                        </div>
                    </div>
                )}
            </form>

            {/* Login Link */}
            <div className="mt-8 text-center">
                <p className="text-sm text-onSurface/70">
                    Already have an account?{' '}
                    <Link
                        href={webMainRoutes.login()}
                        className="hover:text-primary-600 font-medium text-primary transition-colors duration-200"
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </AuthLayout>
    );
}
