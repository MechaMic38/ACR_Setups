import { ButtonHTMLAttributes } from 'react';

export default function DangerButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            disabled={disabled}
            className={`flex items-center rounded-xl px-6 py-3 font-medium transition-colors duration-200 ${
                disabled
                    ? 'cursor-not-allowed bg-surfaceContainer text-onSurface/50'
                    : 'bg-errorContainer/80 text-onErrorContainer hover:bg-errorContainer hover:shadow-lg'
            } ${className}`}
        >
            {children}
        </button>
    );
}
