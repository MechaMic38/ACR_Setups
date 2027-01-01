import { useEffect, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head } from '@inertiajs/react';
import { FiMapPin } from 'react-icons/fi';

import { Location } from '@/types/catalog';
import { PaginatedData } from '@/types/pagination';

import { SURFACE_TYPES_MAP } from '@/constants';

import * as apiLocationRoutes from '@/routes/api/locations';

import useAxiosForm from '@/hooks/use-axios-form';

import UserLayout from '@/layouts/user-layout';

import LocationSetupCard from '@/components/cards/location-setup-card';
import FilteredEmptyState from '@/components/filtered-empty-state';
import LocationSetupCardSkeleton from '@/components/skeletons/location-setup-card-skeleton';
import ActiveFilters, {
    ActiveFilter,
} from '@/components/ui/filters/active-filters';
import FilterPanel from '@/components/ui/filters/filter-panel';
import CatalogHero from '@/components/ui/heroes/catalog-hero';
import SurfaceTypeListbox from '@/components/ui/listboxes/surface-type-list-box';

export default function LocationIndex() {
    const { get, isProcessing } = useAxiosForm<PaginatedData<Location>>([]);
    const [locations, setLocations] = useState<Location[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [surfaceFilter, setSurfaceFilter] = useState(null as string | null);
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
            onError: (err) => {
                console.error('Error while loading locations', err);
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
        setSurfaceFilter(null);
    };

    const hasActiveFilters = Boolean(searchQuery || surfaceFilter);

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
        <UserLayout contentClassName="p-0">
            <Head title="Rally Locations" />

            {/* Hero Section */}
            <CatalogHero
                eyebrow="Explore the rally world"
                title="Rally Locations"
                description="Discover the challenging stages of Assetto Corsa Rally and find configurations tailored to every surface and condition."
                icon={<FiMapPin />}
                accent="secondary"
            />

            {/* Search and Filter Section */}
            <div className="bg-surface py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Search and Filter Bar */}
                    <FilterPanel
                        searchQuery={searchQuery}
                        searchPlaceholder="Search locations by name..."
                        onSearchChange={setSearchQuery}
                        isOpen={isFiltersOpen}
                        onToggle={() => setIsFiltersOpen((prev) => !prev)}
                        hasActiveFilters={hasActiveFilters}
                        onClear={clearFilters}
                    >
                        {/* Surface Type Filter */}
                        <Field>
                            <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                Surface Type
                            </Label>
                            <SurfaceTypeListbox
                                options={Object.keys(SURFACE_TYPES_MAP)}
                                selectedOption={surfaceFilter}
                                onChange={onSurfaceFilterChange}
                            />
                        </Field>
                    </FilterPanel>

                    {/* Active Filters Display */}
                    <ActiveFilters
                        active={hasActiveFilters}
                        onClear={clearFilters}
                    >
                        {searchQuery && (
                            <ActiveFilter
                                label="Search"
                                value={searchQuery}
                                onRemove={() => setSearchQuery('')}
                            />
                        )}

                        {surfaceFilter && (
                            <ActiveFilter
                                label="Surface Type"
                                value={
                                    SURFACE_TYPES_MAP[surfaceFilter]?.text ??
                                    surfaceFilter
                                }
                                variant="tertiary"
                                onRemove={() => setSurfaceFilter(null)}
                            />
                        )}
                    </ActiveFilters>

                    {/* Results Heading */}
                    <div className="mt-10 mb-6 flex flex-col gap-3 border-b border-surfaceContainerHigh pb-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-primary uppercase">
                                The directory
                            </p>

                            <h2 className="text-2xl font-bold text-onSurface">
                                Explore the stages
                            </h2>
                        </div>

                        <span className="inline-flex w-fit items-center rounded-full border border-surfaceContainerHigh bg-surfaceContainer px-4 py-2 text-sm font-medium text-onSurface/70">
                            {filteredLocations.length} location
                            {filteredLocations.length !== 1 ? 's' : ''}
                        </span>
                    </div>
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
