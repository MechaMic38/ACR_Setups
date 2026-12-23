import { useEffect, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head } from '@inertiajs/react';
import { FiFilter, FiMapPin, FiSearch, FiX } from 'react-icons/fi';

import { Location, PaginatedData } from '@/types';

import { SURFACE_TYPES_MAP } from '@/constants';

import * as apiLocationRoutes from '@/routes/api/locations';

import useAxiosForm from '@/hooks/use-axios-form';

import UserLayout from '@/layouts/user-layout';

import LocationSetupCard from '@/components/cards/location-setup-card';
import FilteredEmptyState from '@/components/filtered-empty-state';
import SurfaceTypeListbox from '@/components/form/surface-type-list-box';
import TextInput from '@/components/form/text-input';
import LocationSetupCardSkeleton from '@/components/skeletons/location-setup-card-skeleton';

export default function LocationIndex() {
    const { get, isProcessing } = useAxiosForm<PaginatedData<Location>>([]);
    const [locations, setLocations] = useState<Location[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [surfaceFilter, setSurfaceFilter] = useState('');
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    useEffect(() => {
        fetchLocations();
    }, []);

    const fetchLocations = () => {
        const params: any = { paginate: false };
        if (searchQuery) params.name = searchQuery;
        if (surfaceFilter) params.surface_type = surfaceFilter;

        get(apiLocationRoutes.index.url({ query: { ...params } }), {
            onSuccess: (response) => {
                setLocations(response.data.data);
            },
        });
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
    };

    const onSurfaceFilterChange = (surfaceType: string | null) => {
        setSurfaceFilter(surfaceType || '');
    };

    const clearFilters = () => {
        setSearchQuery('');
        setSurfaceFilter('');
    };

    const hasActiveFilters = searchQuery || surfaceFilter;

    const filteredLocations = locations.filter((location) => {
        const matchesSearch =
            !searchQuery ||
            location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            location.description
                .toLowerCase()
                .includes(searchQuery.toLowerCase());

        const matchesSurface =
            !surfaceFilter || location.surfaceType === surfaceFilter;

        return matchesSearch && matchesSurface;
    });

    return (
        <UserLayout>
            <Head title="Rally Locations" />

            {/* Hero Section */}
            <div className="relative border-b border-surfaceContainerHigh bg-surfaceContainer py-16">
                <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
                    <h1 className="text-4xl font-bold tracking-tight text-onSurface sm:text-5xl">
                        Rally Locations
                    </h1>
                    <p className="mx-auto mt-4 max-w-3xl text-lg text-onSurface/70">
                        Discover all the challenging stages in Assetto Corsa
                        Rally
                    </p>
                </div>
            </div>

            {/* Search and Filter Section */}
            <div className="bg-surface py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-6 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-4">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <div className="relative flex-1">
                                <TextInput
                                    type="text"
                                    name="search"
                                    placeholder="Search locations by name or description..."
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    icon={
                                        <FiSearch className="text-onSurface/50" />
                                    }
                                    className=""
                                />
                            </div>
                            <button
                                onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                                className="flex items-center rounded-lg border border-surfaceContainerHigh bg-surface px-4 py-3 transition-colors duration-200 hover:border-primary/30"
                            >
                                <FiFilter className="mr-2 text-onSurface/70" />
                                Filters
                                {hasActiveFilters && (
                                    <span className="ml-2 rounded-full bg-primary px-2 py-1 text-xs text-surfaceContainer">
                                        Active
                                    </span>
                                )}
                            </button>
                        </div>

                        {/* Advanced Filters Dropdown */}
                        {isFiltersOpen && (
                            <div className="mt-4 rounded-lg border border-surfaceContainerHigh bg-surface p-4">
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    {/* Surface Type Filter */}
                                    <Field>
                                        <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                            Surface Type
                                        </Label>
                                        <SurfaceTypeListbox
                                            options={Object.keys(
                                                SURFACE_TYPES_MAP,
                                            )}
                                            selectedOption={surfaceFilter}
                                            onChange={onSurfaceFilterChange}
                                        />
                                    </Field>
                                </div>

                                {/* Clear Filters Button */}
                                {hasActiveFilters && (
                                    <div className="mt-4 flex justify-end">
                                        <button
                                            onClick={clearFilters}
                                            className="flex items-center px-4 py-2 text-onSurface/70 transition-colors duration-200 hover:text-onSurface"
                                        >
                                            <FiX className="mr-1" />
                                            Clear all filters
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Active Filters Display */}
                    {hasActiveFilters && (
                        <div className="mb-6 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-onSurface/70">
                                    Active filters:
                                </span>
                                <button
                                    onClick={clearFilters}
                                    className="hover:text-primary-600 text-sm text-primary transition-colors duration-200"
                                >
                                    Clear all
                                </button>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {searchQuery && (
                                    <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                                        Search: {searchQuery}
                                        <button
                                            onClick={() => setSearchQuery('')}
                                            className="hover:text-primary-800 ml-2"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </span>
                                )}
                                {surfaceFilter && (
                                    <span className="inline-flex items-center rounded-full bg-secondary/10 px-3 py-1 text-sm text-secondary">
                                        Surface:{' '}
                                        {SURFACE_TYPES_MAP[
                                            surfaceFilter as keyof typeof SURFACE_TYPES_MAP
                                        ]?.text || surfaceFilter}
                                        <button
                                            onClick={() => setSurfaceFilter('')}
                                            className="hover:text-secondary-800 ml-2"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Results Count */}
                    {!isProcessing && (
                        <div className="mb-6">
                            <p className="text-onSurface/70">
                                Showing {filteredLocations.length} location
                                {filteredLocations.length !== 1 ? 's' : ''}
                                {hasActiveFilters && ' (filtered)'}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Locations Grid */}
            <div className="bg-surface py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {isProcessing ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {[...Array(6)].map((_, i) => (
                                <LocationSetupCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : filteredLocations.length === 0 ? (
                        <FilteredEmptyState
                            entityName="locations"
                            title="No locations found"
                            description="Check back later for new locations"
                            icon={<FiMapPin />}
                            hasActiveFilters={hasActiveFilters}
                            onClearFilters={clearFilters}
                        />
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {filteredLocations.map((location) => (
                                <LocationSetupCard
                                    key={location.id}
                                    location={location}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
