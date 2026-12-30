import { useEffect, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head, router } from '@inertiajs/react';
import { FiChevronRight, FiMapPin } from 'react-icons/fi';

import { Location } from '@/types/catalog';
import { PaginatedData } from '@/types/pagination';

import { SURFACE_TYPES_MAP } from '@/constants';

import * as webSetupWizardRoutes from '@/routes/setups/create';

import * as apiLocationRoutes from '@/routes/api/locations';

import useAxiosForm from '@/hooks/use-axios-form';

import UserLayout from '@/layouts/user-layout';

import LocationCard from '@/components/cards/location-card';
import FilteredEmptyState from '@/components/filtered-empty-state';
import LocationCardSkeleton from '@/components/skeletons/location-card-skeleton';
import Button from '@/components/ui/button';
import FilterPanel from '@/components/ui/filters/filter-panel';
import SetupWizardHero from '@/components/ui/heroes/setup-wizard-hero';
import SurfaceTypeListbox from '@/components/ui/listboxes/surface-type-list-box';

export default function SetupCreateLocation() {
    const { get, isProcessing } = useAxiosForm<PaginatedData<Location>>([]);

    const [locations, setLocations] = useState<Location[]>([]);
    const [selectedLocation, setSelectedLocation] = useState<Location | null>(
        null,
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [surfaceFilter, setSurfaceFilter] = useState<string | null>(null);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    useEffect(() => {
        get(apiLocationRoutes.index.url({ query: { paginate: false } }), {
            onSuccess: (response) => {
                setLocations(response.data.data);
            },
        });
    }, []);

    const proceedToVehicle = () => {
        if (!selectedLocation) return;

        router.get(webSetupWizardRoutes.vehicle.url(), {
            location_id: selectedLocation.id,
        });
    };

    const clearFilters = () => {
        setSearchQuery('');
        setSurfaceFilter(null);
    };

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const hasActiveFilters = Boolean(normalizedQuery || surfaceFilter);

    const filteredLocations = locations.filter((location) => {
        const matchesSearch =
            !normalizedQuery ||
            location.name.toLowerCase().includes(normalizedQuery) ||
            location.description.toLowerCase().includes(normalizedQuery);

        const matchesSurface =
            !surfaceFilter || location.surfaceType === surfaceFilter;

        return matchesSearch && matchesSurface;
    });

    return (
        <UserLayout contentClassName="p-0">
            <Head title="Create Setup - Choose Location" />

            <div className="relative isolate mx-auto max-w-7xl px-4 py-10 pb-36 sm:px-6 sm:py-12 lg:px-8">
                {/* Wizard Hero */}
                <SetupWizardHero
                    step={1}
                    title="Choose your rally location"
                    subTitle="Every great setup starts with the right stage. Select a
                        location to begin configuring your vehicle."
                />

                {/* Location Selection */}
                <section className="mx-auto max-w-5xl">
                    {/* Section Heading */}
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="mb-1 text-xs font-semibold tracking-widest text-primary uppercase">
                                Location Library
                            </p>

                            <h2 className="text-xl font-bold text-onSurface sm:text-2xl">
                                Explore rally locations
                            </h2>

                            <p className="mt-1 text-sm text-onSurface/60">
                                Find your next stage or narrow the list by
                                surface type.
                            </p>
                        </div>

                        <div className="rounded-full border border-surfaceContainerHigh bg-surfaceContainer/70 px-3 py-1.5 text-xs font-medium text-onSurface/65">
                            {filteredLocations.length}{' '}
                            {filteredLocations.length === 1
                                ? 'location'
                                : 'locations'}
                        </div>
                    </div>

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
                        <Field>
                            <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                Surface Type
                            </Label>

                            <SurfaceTypeListbox
                                options={Object.keys(SURFACE_TYPES_MAP)}
                                selectedOption={surfaceFilter}
                                onChange={(surfaceType) =>
                                    setSurfaceFilter(surfaceType || null)
                                }
                            />
                        </Field>
                    </FilterPanel>

                    {/* Location Cards */}
                    <div className="mt-6">
                        {isProcessing ? (
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                                {[...Array(6)].map((_, i) => (
                                    <LocationCardSkeleton key={i} />
                                ))}
                            </div>
                        ) : filteredLocations.length === 0 ? (
                            <FilteredEmptyState
                                entityName="locations"
                                title="No locations found"
                                description="Try adjusting your search or surface filters."
                                hasActiveFilters={hasActiveFilters}
                                onClearFilters={clearFilters}
                            />
                        ) : (
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                                {filteredLocations.map((location) => (
                                    <LocationCard
                                        key={location.id}
                                        location={location}
                                        mode="selection"
                                        selected={
                                            selectedLocation?.id === location.id
                                        }
                                        onSelect={setSelectedLocation}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {/* Persistent Selection Bar */}
            <div className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-5xl sm:inset-x-6 sm:bottom-5">
                <div className="rounded-2xl border border-surfaceContainerHigh/90 bg-surfaceContainer/95 p-3 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        {/* Selected Location */}
                        <div
                            className="flex min-w-0 items-center gap-3"
                            aria-live="polite"
                            aria-atomic="true"
                        >
                            <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surface">
                                {selectedLocation?.imgBannerPath ? (
                                    <img
                                        src={selectedLocation.imgBannerPath}
                                        alt=""
                                        className="h-full w-full object-contain"
                                    />
                                ) : (
                                    <FiMapPin className="h-5 w-5 text-onSurface/30" />
                                )}
                            </div>

                            <div className="min-w-0">
                                <p className="text-[10px] font-semibold tracking-widest text-onSurface/50 uppercase">
                                    {selectedLocation
                                        ? 'Selected Location'
                                        : 'Waiting for Selection'}
                                </p>

                                <p className="truncate text-sm font-semibold text-onSurface sm:text-base">
                                    {selectedLocation?.name ||
                                        'Choose a location to continue'}
                                </p>

                                <p className="truncate text-xs text-onSurface/50">
                                    {selectedLocation
                                        ? 'Ready to choose your vehicle'
                                        : 'Select one of the locations above'}
                                </p>
                            </div>
                        </div>

                        {/* Continue */}
                        <Button
                            onClick={proceedToVehicle}
                            disabled={!selectedLocation}
                            variant="primary"
                            appearance="solid"
                            size="lg"
                            className="w-full shrink-0 rounded-xl px-5 py-3 sm:w-auto"
                        >
                            Next: Choose Vehicle
                            <FiChevronRight />
                        </Button>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
