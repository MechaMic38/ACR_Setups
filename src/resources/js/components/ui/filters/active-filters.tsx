import type { ReactNode } from 'react';

import { FiX } from 'react-icons/fi';

import { cn } from '@/lib/utils';

import Button from '@/components/ui/button';

type ActiveFilterVariant =
    'primary' | 'secondary' | 'tertiary' | 'warning' | 'danger';

interface ActiveFiltersProps {
    active: boolean;
    onClear: () => void;
    children: ReactNode;
}

interface ActiveFilterProps {
    label: string;
    value: ReactNode;
    variant?: ActiveFilterVariant;
    onRemove: () => void;
}

const variants: Record<ActiveFilterVariant, string> = {
    primary: 'bg-primary/10 text-primary',
    secondary: 'bg-secondary/10 text-secondary',
    tertiary: 'bg-tertiary/10 text-tertiary',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-error/10 text-error',
};

export function ActiveFilter({
    label,
    value,
    variant = 'primary',
    onRemove,
}: ActiveFilterProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm',
                variants[variant],
            )}
        >
            <span>
                {label}: {value}
            </span>

            <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove ${label} filter`}
                className="ml-1 inline-flex shrink-0 items-center justify-center rounded-full p-0.5 transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
                <FiX className="h-3.5 w-3.5" />
            </button>
        </span>
    );
}

export default function ActiveFilters({
    active,
    onClear,
    children,
}: ActiveFiltersProps) {
    if (!active) return null;

    return (
        <div className="mb-6 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-4">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-onSurface/70">
                    Active filters:
                </span>

                <Button
                    variant="tertiary"
                    appearance="ghost"
                    size="sm"
                    onClick={onClear}
                    className="text-onSurface/70 [&:not(:disabled):hover]:text-onSurface"
                >
                    Clear all
                </Button>
            </div>

            <div className="mt-2 flex flex-wrap gap-2">{children}</div>
        </div>
    );
}
