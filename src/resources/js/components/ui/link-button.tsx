import type { ComponentProps } from 'react';

import { Link as InertiaLink } from '@inertiajs/react';

import { type ButtonStyleProps, getButtonClassName } from './button.styles';

type LinkButtonProps = Omit<
    ComponentProps<typeof InertiaLink>,
    'className' | keyof ButtonStyleProps
> &
    ButtonStyleProps & {
        className?: string;
    };

export default function LinkButton({
    variant = 'primary',
    appearance,
    size = 'md',
    className = '',
    ...props
}: LinkButtonProps) {
    return (
        <InertiaLink
            {...props}
            className={getButtonClassName({
                variant,
                appearance,
                size,
                className,
            })}
        />
    );
}
