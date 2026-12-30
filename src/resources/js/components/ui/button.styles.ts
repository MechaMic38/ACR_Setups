import { cn } from '@/lib/utils';

type ButtonVariant =
    'primary' | 'secondary' | 'tertiary' | 'warning' | 'danger';
type ButtonAppearance =
    'solid' | 'soft' | 'surfaceLit' | 'surfaceUnlit' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

const defaultAppearances: Record<ButtonVariant, ButtonAppearance> = {
    primary: 'solid',
    secondary: 'surfaceLit',
    tertiary: 'ghost',
    warning: 'surfaceLit',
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
            [&:not(:disabled):hover]:bg-primary/80
            focus-visible:ring-primary
        `,
        soft: `
            border-primaryContainer
            bg-primaryContainer/50 text-onPrimaryContainer
            [&:not(:disabled):hover]:bg-primaryContainer
            focus-visible:ring-primary
        `,
        surfaceLit: `
            border-primary/30
            bg-surface text-primary
            [&:not(:disabled):hover]:border-primary/60
            [&:not(:disabled):hover]:bg-primary/5
            focus-visible:ring-primary
        `,
        surfaceUnlit: `
            border-surfaceContainerHigh
            bg-surface text-primary
            [&:not(:disabled):hover]:border-primary/60
            focus-visible:ring-primary
        `,
        ghost: `
            border-transparent
            bg-transparent text-primary
            shadow-none
            [&:not(:disabled):hover]:bg-primary/5
            focus-visible:ring-primary
        `,
    },

    secondary: {
        solid: `
            border-secondary
            bg-secondary text-onSecondary
            [&:not(:disabled):hover]:bg-secondary/80
            focus-visible:ring-secondary
        `,
        soft: `
            border-secondaryContainer
            bg-secondaryContainer/50 text-onSecondaryContainer
            [&:not(:disabled):hover]:bg-secondaryContainer
            focus-visible:ring-secondary
        `,
        surfaceLit: `
            border-secondary/30
            bg-surface text-secondary
            [&:not(:disabled):hover]:border-secondary/60
            [&:not(:disabled):hover]:bg-secondary/5
            focus-visible:ring-secondary
        `,
        surfaceUnlit: `
            border-surfaceContainerHigh
            bg-surface text-secondary
            [&:not(:disabled):hover]:border-secondary/60
            focus-visible:ring-secondary
        `,
        ghost: `
            border-transparent
            bg-transparent text-secondary
            shadow-none
            [&:not(:disabled):hover]:bg-secondary/5
            focus-visible:ring-secondary
        `,
    },

    tertiary: {
        solid: `
            border-tertiary
            bg-tertiary text-onTertiary
            [&:not(:disabled):hover]:bg-tertiary/80
            focus-visible:ring-tertiary
        `,
        soft: `
            border-tertiaryContainer
            bg-tertiaryContainer/50 text-onTertiaryContainer
            [&:not(:disabled):hover]:bg-tertiaryContainer
            focus-visible:ring-tertiary
        `,
        surfaceLit: `
            border-tertiary/30
            bg-surface text-tertiary
            [&:not(:disabled):hover]:border-tertiary/60
            [&:not(:disabled):hover]:bg-tertiary/5
            focus-visible:ring-tertiary
        `,
        surfaceUnlit: `
            border-surfaceContainerHigh
            bg-surface text-tertiary
            [&:not(:disabled):hover]:border-tertiary/60
            focus-visible:ring-tertiary
        `,
        ghost: `
            border-transparent
            bg-transparent text-tertiary
            shadow-none
            [&:not(:disabled):hover]:bg-tertiary/5
            focus-visible:ring-tertiary
        `,
    },

    warning: {
        solid: `
            border-warning
            bg-warning text-onWarning
            [&:not(:disabled):hover]:bg-warning/80
            focus-visible:ring-warning
        `,
        soft: `
            border-warningContainer
            bg-warningContainer/50 text-onWarningContainer
            [&:not(:disabled):hover]:bg-warningContainer
            focus-visible:ring-warning
        `,
        surfaceLit: `
            border-warning/30
            bg-surface text-warning
            [&:not(:disabled):hover]:border-warning/60
            [&:not(:disabled):hover]:bg-warning/5
            focus-visible:ring-warning
        `,
        surfaceUnlit: `
            border-surfaceContainerHigh
            bg-surface text-warning
            [&:not(:disabled):hover]:border-warning/60
            focus-visible:ring-warning
        `,
        ghost: `
            border-transparent
            bg-transparent text-warning
            shadow-none
            [&:not(:disabled):hover]:bg-warning/5
            focus-visible:ring-warning
        `,
    },

    danger: {
        solid: `
            border-error
            bg-error text-onError
            [&:not(:disabled):hover]:bg-error/80
            focus-visible:ring-error
        `,
        soft: `
            border-errorContainer
            bg-errorContainer/50 text-onErrorContainer
            [&:not(:disabled):hover]:bg-errorContainer
            focus-visible:ring-error
        `,
        surfaceLit: `
            border-error/30
            bg-surface text-error
            [&:not(:disabled):hover]:border-error/60
            [&:not(:disabled):hover]:bg-error/5
            focus-visible:ring-error
        `,
        surfaceUnlit: `
            border-surfaceContainerHigh
            bg-surface text-error
            [&:not(:disabled):hover]:border-error/60
            focus-visible:ring-error
        `,
        ghost: `
            border-transparent
            bg-transparent text-error
            shadow-none
            [&:not(:disabled):hover]:bg-error/5
            focus-visible:ring-error
        `,
    },
};

export interface ButtonStyleProps {
    variant?: ButtonVariant;
    appearance?: ButtonAppearance;
    size?: ButtonSize;
}

interface GetButtonClassNameOptions extends ButtonStyleProps {
    className?: string;
}

const baseStyles = `
    inline-flex cursor-pointer items-center justify-center gap-2
    rounded-lg border
    font-medium
    transition duration-200 ease-out
    focus-visible:ring-2 focus-visible:ring-offset-2
    focus-visible:ring-offset-surface focus-visible:outline-none
    disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none
`;

export function getButtonClassName({
    variant = 'primary',
    appearance,
    size = 'md',
    className = '',
}: GetButtonClassNameOptions): string {
    const resolvedAppearance = appearance ?? defaultAppearances[variant];

    return cn(
        // Base styles
        baseStyles,
        // Size
        sizes[size],
        // Variant and appearance
        variants[variant][resolvedAppearance],
        // Additional styles
        className,
    );
}
