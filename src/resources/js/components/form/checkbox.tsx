import { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-surfaceContainerHigh bg-surface text-primary shadow-sm focus:ring-primary ' +
                className
            }
        />
    );
}
