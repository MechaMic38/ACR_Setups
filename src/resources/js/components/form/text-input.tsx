import React, { useState } from 'react';

import { Input } from '@headlessui/react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

interface TextInputProps {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    type?: string;
    name?: string;
    placeholder?: string;
    required?: boolean;
    icon?: React.ReactNode;
    error?: string | null;
    className?: string;
    inputClassName?: string;
    iconClassName?: string;
}

export default function TextInput({
    value,
    onChange,
    type = 'text',
    name,
    placeholder = '',
    required,
    icon,
    error,
    className,
    inputClassName,
    iconClassName,
}: TextInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <div className={`relative flex-1 ${className}`}>
            {icon && (
                <div
                    className={`absolute top-1/2 left-3 -translate-y-1/2 transform ${iconClassName}`}
                >
                    {icon}
                </div>
            )}
            <input
                type={
                    type === 'password' && !showPassword
                        ? 'password'
                        : type === 'password'
                          ? 'text'
                          : type
                }
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                className={`w-full rounded-lg border bg-surface py-3 text-onSurface transition-colors outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    error ? 'border-error' : 'border-surfaceContainerHigh'
                } ${icon ? 'pl-10' : 'pl-4'} ${
                    type === 'password' ? 'pr-10' : 'pr-4'
                } ${inputClassName}`}
                required={required}
            />
            {type === 'password' && (
                <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-onSurface/70 transition-colors duration-200 hover:text-onSurface"
                >
                    {showPassword ? (
                        <FiEyeOff className="text-lg" />
                    ) : (
                        <FiEye className="text-lg" />
                    )}
                </button>
            )}
        </div>
    );
}
