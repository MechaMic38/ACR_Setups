import type { ButtonHTMLAttributes } from 'react';

import { Button as HeadlessButton } from '@headlessui/react';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger';
type ButtonAppearance = 'solid' | 'soft' | 'surfaceLit' | 'surfaceUnlit' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    appearance?: ButtonAppearance;
    size?: ButtonSize;
}

const defaultAppearances: Record<ButtonVariant, ButtonAppearance> = {
    primary: 'solid',
    secondary: 'surfaceLit',
    tertiary: 'ghost',
    danger: 'surfaceLit',
};

const sizes: Record<ButtonSize, string> = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-4 py-3 text-md',
};

const variants: Record<ButtonVariant, Record<ButtonAppearance, string>> = {
    primary: {
        solid: `
            border-primary
            bg-primary text-onPrimary
            enabled:hover:bg-primary/80
            focus-visible:ring-primary
        `,
        soft: `
            border-primaryContainer
            bg-primaryContainer/50 text-onPrimaryContainer
            enabled:hover:bg-primaryContainer
            focus-visible:ring-primary
        `,
        surfaceLit: `
            border-primary/30
            bg-surface text-primary
            enabled:hover:border-primary/60
            enabled:hover:bg-primary/5
            focus-visible:ring-primary
        `,
        surfaceUnlit: `
            border-surfaceContainerHigh
            bg-surface text-primary
            enabled:hover:border-primary/60
            focus-visible:ring-primary
        `,
        ghost: `
            border-transparent
            bg-transparent text-primary
            shadow-none
            enabled:hover:bg-primary/5
            focus-visible:ring-primary
        `,
    },

    secondary: {
        solid: `
            border-secondary
            bg-secondary text-onSecondary
            enabled:hover:bg-secondary/80
            focus-visible:ring-secondary
        `,
        soft: `
            border-secondaryContainer
            bg-secondaryContainer/50 text-onSecondaryContainer
            enabled:hover:bg-secondaryContainer
            focus-visible:ring-secondary
        `,
        surfaceLit: `
            border-secondary/30
            bg-surface text-secondary
            enabled:hover:border-secondary/60
            enabled:hover:bg-secondary/5
            focus-visible:ring-secondary
        `,
        surfaceUnlit: `
            border-surfaceContainerHigh
            bg-surface text-secondary
            enabled:hover:border-secondary/60
            focus-visible:ring-secondary
        `,
        ghost: `
            border-transparent
            bg-transparent text-secondary
            shadow-none
            enabled:hover:bg-secondary/5
            focus-visible:ring-secondary
        `,
    },

    tertiary: {
        solid: `
            border-tertiary
            bg-tertiary text-onTertiary
            enabled:hover:bg-tertiary/80
            focus-visible:ring-tertiary
        `,
        soft: `
            border-tertiaryContainer
            bg-tertiaryContainer/50 text-onTertiaryContainer
            enabled:hover:bg-tertiaryContainer
            focus-visible:ring-tertiary
        `,
        surfaceLit: `
            border-tertiary/30
            bg-surface text-tertiary
            enabled:hover:border-tertiary/60
            enabled:hover:bg-tertiary/5
            focus-visible:ring-tertiary
        `,
        surfaceUnlit: `
            border-surfaceContainerHigh
            bg-surface text-tertiary
            enabled:hover:border-tertiary/60
            focus-visible:ring-tertiary
        `,
        ghost: `
            border-transparent
            bg-transparent text-tertiary
            shadow-none
            enabled:hover:bg-tertiary/5
            focus-visible:ring-tertiary
        `,
    },

    danger: {
        solid: `
            border-error
            bg-error text-onError
            enabled:hover:bg-error/80
            focus-visible:ring-error
        `,
        soft: `
            border-errorContainer
            bg-errorContainer/50 text-onErrorContainer
            enabled:hover:bg-errorContainer
            focus-visible:ring-error
        `,
        surfaceLit: `
            border-error/30
            bg-surface text-error
            enabled:hover:border-error/60
            enabled:hover:bg-error/5
            focus-visible:ring-error
        `,
        surfaceUnlit: `
            border-surfaceContainerHigh
            bg-surface text-error
            enabled:hover:border-error/60
            focus-visible:ring-error
        `,
        ghost: `
            border-transparent
            bg-transparent text-error
            shadow-none
            enabled:hover:bg-error/5
            focus-visible:ring-error
        `,
    },
};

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
    const resolvedAppearance = appearance ?? defaultAppearances[variant];

    return (
        <HeadlessButton
            {...props}
            type={type}
            disabled={disabled}
            className={[
                // Base styles
                `inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border font-medium transition duration-200 ease-out focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none`,
                // Size
                sizes[size],
                // Variant and appearance
                variants[variant][resolvedAppearance],
                // Additional styles
                className,
            ].join(' ')}
        >
            {children}
        </HeadlessButton>
    );
}
