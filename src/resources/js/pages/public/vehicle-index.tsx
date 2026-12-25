import { useEffect, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head } from '@inertiajs/react';
import { LiaCarSideSolid } from 'react-icons/lia';

import { Category, Manufacturer, PaginatedData, Vehicle } from '@/types';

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
        <UserLayout>
            <Head title="Rally Vehicles" />

            {/* Hero Section */}
            <div className="relative border-b border-surfaceContainerHigh bg-surfaceContainer py-16">
                <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
                    <h1 className="text-4xl font-bold tracking-tight text-onSurface sm:text-5xl">
                        Rally Vehicles
                    </h1>
                    <p className="mx-auto mt-4 max-w-3xl text-lg text-onSurface/70">
                        Discover all the powerful machines in Assetto Corsa
                        Rally
                    </p>
                </div>
            </div>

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

                    {/* Results Count */}
                    {!isProcessingVehicles && (
                        <div className="mb-6">
                            <p className="text-onSurface/70">
                                Showing {filteredVehicles.length} vehicle
                                {filteredVehicles.length !== 1 ? 's' : ''}
                                {hasActiveFilters && ' (filtered)'}
                            </p>
                        </div>
                    )}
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
