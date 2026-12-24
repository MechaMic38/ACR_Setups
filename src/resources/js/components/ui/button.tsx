import type { ButtonHTMLAttributes } from 'react';

import { Button as HeadlessButton } from '@headlessui/react';

import { type ButtonStyleProps, getButtonClassName } from './button.styles';

interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonStyleProps {}

export default function Button({
    variant = 'primary',
    appearance,
    size = 'md',
    type = 'button',
    className = '',
    disabled,
    children,
    ...props
}: ButtonProps) {
    return (
        <HeadlessButton
            {...props}
            type={type}
            disabled={disabled}
            className={getButtonClassName({
                variant,
                appearance,
                size,
                className,
            })}
        >
            {children}
        </HeadlessButton>
    );
}
