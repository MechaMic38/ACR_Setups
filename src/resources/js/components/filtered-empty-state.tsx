import React from 'react';

import { FiFilter, FiGrid } from 'react-icons/fi';

import Button from './ui/button';

interface FilteredEmptyStateProps {
    entityName: string;
    hasActiveFilters: any;
    title?: string;
    description?: string;
    filterTitle?: string;
    filterDescription?: string;
    icon?: React.ReactNode;
    className?: string;
    onClearFilters?: () => void;
    onCreate?: () => void;
}

const FilteredEmptyState: React.FC<FilteredEmptyStateProps> = ({
    entityName = 'items',
    hasActiveFilters = false,
    title,
    description,
    filterTitle,
    filterDescription,
    onClearFilters,
    onCreate,
    icon,
    className = '',
}) => {
    const defaultIcon =
        icon ||
        (hasActiveFilters ? (
            <FiFilter className="mx-auto mb-4 text-4xl text-onSurface/50" />
        ) : (
            <FiGrid className="mx-auto mb-4 text-4xl text-onSurface/50" />
        ));

    const displayedTitle = hasActiveFilters
        ? filterTitle || `No ${entityName} match your search`
        : title || `No ${entityName} found`;

    const displayedDescription = hasActiveFilters
        ? filterDescription || 'Try adjusting your search terms'
        : description || `Get started by creating your first ${entityName}`;

    const action = hasActiveFilters ? (
        <Button
            onClick={onClearFilters}
            variant="primary"
            appearance="solid"
            size="lg"
        >
            Clear Search
        </Button>
    ) : onCreate ? (
        <Button
            onClick={onCreate}
            variant="primary"
            appearance="solid"
            size="lg"
        >
            Create {entityName.charAt(0).toUpperCase() + entityName.slice(1)}
        </Button>
    ) : null;

    return (
        <div
            className={`rounded-xl border border-surfaceContainerHigh bg-surfaceContainer py-12 text-center ${className}`}
        >
            <div className="mb-4 flex items-center justify-center text-4xl text-onSurface/50">
                {defaultIcon}
            </div>
            <h3 className="text-lg font-medium text-onSurface">
                {displayedTitle}
            </h3>
            <p className="mt-1 text-onSurface/70">{displayedDescription}</p>
            {(onClearFilters || onCreate) && (
                <div className="mt-4">{action}</div>
            )}
        </div>
    );
};

export default FilteredEmptyState;
