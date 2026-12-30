import type { ReactNode } from 'react';

import { FiRefreshCw, FiSearch, FiX } from 'react-icons/fi';

import { cn } from '@/lib/utils';

import TextInput from '@/components/form/text-input';
import Button from '@/components/ui/button';
import FiltersButton from '@/components/ui/filters/filters-button';

interface FilterPanelProps {
    // Text search
    searchQuery: string;
    searchPlaceholder: string;
    onSearchChange: (value: string) => void;

    // Advanced filters (optional)
    isOpen?: boolean;
    onToggle?: () => void;
    hasActiveFilters?: boolean;
    onClear?: () => void;
    filtersClassName?: string;
    children?: ReactNode;

    // Refresh (optional)
    onRefresh?: () => void;
    isRefreshing?: boolean;
}

export default function FilterPanel({
    searchQuery,
    searchPlaceholder,
    onSearchChange,

    isOpen = false,
    onToggle,
    hasActiveFilters = false,
    onClear,
    filtersClassName = 'grid grid-cols-1 gap-4 md:grid-cols-2',
    children,

    onRefresh,
    isRefreshing = false,
}: FilterPanelProps) {
    const hasAdvancedFilters = children != null;

    return (
        <div className="mb-6 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-4">
            {/* Search and Actions */}
            <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative flex-1">
                    <TextInput
                        type="text"
                        name="search"
                        placeholder={searchPlaceholder}
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        icon={<FiSearch className="text-onSurface/50" />}
                    />
                </div>

                {/* Advanced Filters Toggle */}
                {hasAdvancedFilters && onToggle && (
                    <FiltersButton
                        onClick={onToggle}
                        active={hasActiveFilters}
                    />
                )}

                {/* Refresh Button */}
                {onRefresh && (
                    <Button
                        type="button"
                        variant="secondary"
                        appearance="surfaceUnlit"
                        size="md"
                        onClick={onRefresh}
                        disabled={isRefreshing}
                        aria-label="Refresh"
                        title="Refresh"
                    >
                        <FiRefreshCw
                            className={cn(
                                'h-4 w-4 text-onSurface/70',
                                isRefreshing && 'animate-spin',
                            )}
                        />
                    </Button>
                )}
            </div>

            {/* Advanced Filters */}
            {hasAdvancedFilters && isOpen && (
                <div className="mt-4 rounded-lg border border-surfaceContainerHigh bg-surface p-4">
                    <div className={cn(filtersClassName)}>{children}</div>

                    {/* Clear Filters */}
                    {hasActiveFilters && onClear && (
                        <div className="mt-4 flex justify-end">
                            <Button
                                variant="secondary"
                                appearance="ghost"
                                size="sm"
                                onClick={onClear}
                                className="text-onSurface/70 [&:not(:disabled):hover]:text-onSurface"
                            >
                                <FiX className="h-4 w-4" />
                                Clear all filters
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
