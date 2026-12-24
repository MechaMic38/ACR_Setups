import React from 'react';
import { useEffect, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head } from '@inertiajs/react';
import { FiFilter, FiSearch, FiX } from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';

import { Category, Manufacturer, PaginatedData, Vehicle } from '@/types';

import * as apiCategoryRoutes from '@/routes/api/categories';
import * as apiManufacturerRoutes from '@/routes/api/manufacturers';
import * as apiVehicleRoutes from '@/routes/api/vehicles';

import useAxiosForm from '@/hooks/use-axios-form';

import UserLayout from '@/layouts/user-layout';

import VehicleSetupCard from '@/components/cards/vehicle-setup-card';
import FilteredEmptyState from '@/components/filtered-empty-state';
import CategoryListbox from '@/components/form/category-list-box';
import ManufacturerListbox from '@/components/form/manufacturer-list-box';
import TextInput from '@/components/form/text-input';
import VehicleSetupCardSkeleton from '@/components/skeletons/vehicle-setup-card-skeleton';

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
        setFilters({ ...filters, category });
    };

    const onManufacturerChange = (manufacturer: Manufacturer | null) => {
        setFilters({ ...filters, manufacturer });
    };

    const clearFilters = () => {
        setFilters({ category: null, manufacturer: null });
        setSearchQuery('');
    };

    const hasActiveFilters =
        filters.category || filters.manufacturer || searchQuery;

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
                    <div className="mb-6 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-4">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <div className="relative flex-1">
                                <TextInput
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    icon={
                                        <FiSearch className="text-onSurface/50" />
                                    }
                                    placeholder="Search vehicles by name, manufacturer, or category..."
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
                                    {/* Category Filter */}
                                    <Field>
                                        <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                            Category
                                        </Label>
                                        <CategoryListbox
                                            options={categories}
                                            selectedOption={
                                                filters.category || null
                                            }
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
                                            selectedOption={
                                                filters.manufacturer
                                            }
                                            onChange={onManufacturerChange}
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
                                {filters.category && (
                                    <span className="inline-flex items-center rounded-full bg-secondary/10 px-3 py-1 text-sm text-secondary">
                                        Category: {filters.category.name}
                                        <button
                                            onClick={() =>
                                                onCategoryChange(null)
                                            }
                                            className="hover:text-secondary-800 ml-2"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </span>
                                )}
                                {filters.manufacturer && (
                                    <span className="inline-flex items-center rounded-full bg-tertiary/10 px-3 py-1 text-sm text-tertiary">
                                        Manufacturer:{' '}
                                        {filters.manufacturer.name}
                                        <button
                                            onClick={() =>
                                                onManufacturerChange(null)
                                            }
                                            className="hover:text-tertiary-800 ml-2"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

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
