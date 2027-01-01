import { useEffect, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head } from '@inertiajs/react';
import { LiaCarSideSolid } from 'react-icons/lia';

import { Category, Manufacturer, Vehicle } from '@/types/catalog';
import { PaginatedData } from '@/types/pagination';

import * as apiCategoryRoutes from '@/routes/api/categories';
import * as apiManufacturerRoutes from '@/routes/api/manufacturers';
import * as apiVehicleRoutes from '@/routes/api/vehicles';

import useAxiosForm from '@/hooks/use-axios-form';

import UserLayout from '@/layouts/user-layout';

import VehicleSetupCard from '@/components/cards/vehicle-setup-card';
import FilteredEmptyState from '@/components/filtered-empty-state';
import VehicleSetupCardSkeleton from '@/components/skeletons/vehicle-setup-card-skeleton';
import ActiveFilters, {
    ActiveFilter,
} from '@/components/ui/filters/active-filters';
import FilterPanel from '@/components/ui/filters/filter-panel';
import CatalogHero from '@/components/ui/heroes/catalog-hero';
import CategoryListbox from '@/components/ui/listboxes/category-list-box';
import ManufacturerListbox from '@/components/ui/listboxes/manufacturer-list-box';

export default function VehicleIndex() {
    // API hooks
    const { get: getVehicles, isProcessing: isProcessingVehicles } =
        useAxiosForm<PaginatedData<Vehicle>>([]);
    const { get: getManufacturers, isProcessing: isProcessingManufacturers } =
        useAxiosForm<PaginatedData<Manufacturer>>([]);
    const { get: getCategories, isProcessing: isProcessingCategories } =
        useAxiosForm<PaginatedData<Category>>([]);

    // State
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState({
        category: null as Category | null,
        manufacturer: null as Manufacturer | null,
    });
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    // Fetch data
    useEffect(() => {
        getManufacturers(
            apiManufacturerRoutes.index.url({ query: { paginate: false } }),
            {
                onSuccess: (response) => setManufacturers(response.data.data),
            },
        );

        getCategories(
            apiCategoryRoutes.index.url({ query: { paginate: false } }),
            {
                onSuccess: (response) => setCategories(response.data.data),
            },
        );

        getVehicles(
            apiVehicleRoutes.index.url({ query: { paginate: false } }),
            {
                onSuccess: (response) => setVehicles(response.data.data),
                onError: (err) => {
                    console.error('Error while loading vehicles', err);
                },
            },
        );
    }, []);

    // Filter vehicles
    const filteredVehicles = vehicles.filter((vehicle) => {
        // Search filter
        if (
            searchQuery &&
            !vehicle.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
            !vehicle.manufacturer.name
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) &&
            !vehicle.category.name
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
        ) {
            return false;
        }

        // Category filter
        if (filters.category && vehicle.category.id !== filters.category.id)
            return false;

        // Manufacturer filter
        if (
            filters.manufacturer &&
            vehicle.manufacturer.id !== filters.manufacturer.id
        )
            return false;

        return true;
    });

    const onCategoryChange = (category: Category | null) => {
        setFilters((prev) => ({ ...prev, category }));
    };

    const onManufacturerChange = (manufacturer: Manufacturer | null) => {
        setFilters((prev) => ({ ...prev, manufacturer }));
    };

    const clearFilters = () => {
        setFilters({ category: null, manufacturer: null });
        setSearchQuery('');
    };

    const hasActiveFilters = Boolean(
        filters.category || filters.manufacturer || searchQuery,
    );

    return (
        <UserLayout contentClassName="p-0">
            <Head title="Rally Vehicles" />

            {/* Hero Section */}
            <CatalogHero
                eyebrow="Find your perfect machine"
                title="Rally Vehicles"
                description="Explore the available rally cars and discover configurations suited to your driving style."
                icon={<LiaCarSideSolid />}
                accent="primary"
            />

            {/* Search and Filter Section */}
            <div className="bg-surface py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Search and Filter Bar */}
                    <FilterPanel
                        searchQuery={searchQuery}
                        searchPlaceholder="Search vehicles by name..."
                        onSearchChange={setSearchQuery}
                        isOpen={isFiltersOpen}
                        onToggle={() => setIsFiltersOpen((prev) => !prev)}
                        hasActiveFilters={hasActiveFilters}
                        onClear={clearFilters}
                    >
                        {/* Category Filter */}
                        <Field>
                            <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                Category
                            </Label>

                            <CategoryListbox
                                options={categories}
                                selectedOption={filters.category}
                                onChange={onCategoryChange}
                            />
                        </Field>

                        {/* Manufacturer Filter */}
                        <Field>
                            <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                Manufacturer
                            </Label>

                            <ManufacturerListbox
                                options={manufacturers}
                                selectedOption={filters.manufacturer}
                                onChange={onManufacturerChange}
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

                        {filters.category && (
                            <ActiveFilter
                                label="Category"
                                value={filters.category.name}
                                variant="secondary"
                                onRemove={() => onCategoryChange(null)}
                            />
                        )}

                        {filters.manufacturer && (
                            <ActiveFilter
                                label="Manufacturer"
                                value={filters.manufacturer.name}
                                variant="tertiary"
                                onRemove={() => onManufacturerChange(null)}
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
                                Explore the vehicles
                            </h2>
                        </div>

                        <span className="inline-flex w-fit items-center rounded-full border border-surfaceContainerHigh bg-surfaceContainer px-4 py-2 text-sm font-medium text-onSurface/70">
                            {filteredVehicles.length} vehicle
                            {filteredVehicles.length !== 1 ? 's' : ''}
                        </span>
                    </div>
                </div>
            </div>

            {/* Vehicles Grid */}
            <div className="bg-surface py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {isProcessingVehicles ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {[...Array(6)].map((_, i) => (
                                <VehicleSetupCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : filteredVehicles.length === 0 ? (
                        <FilteredEmptyState
                            entityName="vehicles"
                            title="No vehicles found"
                            description="Check back later for new vehicles"
                            icon={<LiaCarSideSolid />}
                            hasActiveFilters={hasActiveFilters}
                            onClearFilters={clearFilters}
                        />
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {filteredVehicles.map((vehicle) => (
                                <VehicleSetupCard
                                    key={vehicle.id}
                                    vehicle={vehicle}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
