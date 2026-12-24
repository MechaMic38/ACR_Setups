import { ButtonHTMLAttributes } from 'react';

export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={`hover:bg-primary-600 focus:bg-primary-600 active:bg-primary-700 focus:ring-primary-500 inline-flex items-center rounded-xl border border-transparent px-4 py-2 text-xs font-semibold tracking-widest uppercase shadow-lg transition duration-150 ease-in-out hover:shadow-xl focus:ring-2 focus:ring-offset-2 focus:outline-none ${
                disabled
                    ? 'cursor-not-allowed bg-primary text-surfaceContainer opacity-50'
                    : 'bg-primary/80 text-surfaceContainer hover:bg-primary hover:shadow-lg'
            } ${className}`}
            disabled={disabled}
        >
            {children}
        </button>
    );
}
