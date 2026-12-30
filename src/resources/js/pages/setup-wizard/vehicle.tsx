import { useEffect, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head, router } from '@inertiajs/react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';

import { Category, Manufacturer, Vehicle } from '@/types/catalog';
import { PaginatedData } from '@/types/pagination';

import * as webSetupWizardRoutes from '@/routes/setups/create';

import * as apiCategoryRoutes from '@/routes/api/categories';
import * as apiManufacturerRoutes from '@/routes/api/manufacturers';
import * as apiVehicleRoutes from '@/routes/api/vehicles';

import useAxiosForm from '@/hooks/use-axios-form';

import UserLayout from '@/layouts/user-layout';

import VehicleCard from '@/components/cards/vehicle-card';
import FilteredEmptyState from '@/components/filtered-empty-state';
import VehicleCardSkeleton from '@/components/skeletons/vehicle-card-skeleton';
import Button from '@/components/ui/button';
import FilterPanel from '@/components/ui/filters/filter-panel';
import SetupWizardHero from '@/components/ui/heroes/setup-wizard-hero';
import CategoryListbox from '@/components/ui/listboxes/category-list-box';
import ManufacturerListbox from '@/components/ui/listboxes/manufacturer-list-box';

interface SetupCreateVehicleProps {
    location_id: string;
}

export default function SetupCreateVehicle({
    location_id,
}: SetupCreateVehicleProps) {
    const { get, isProcessing } = useAxiosForm<PaginatedData<Vehicle>>([]);
    const { get: getManufacturers } = useAxiosForm<PaginatedData<Manufacturer>>(
        [],
    );
    const { get: getCategories } = useAxiosForm<PaginatedData<Category>>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(
        null,
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState({
        category: null as Category | null,
        manufacturer: null as Manufacturer | null,
    });
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    useEffect(() => {
        get(apiVehicleRoutes.index.url({ query: { paginate: false } }), {
            onSuccess: (response) => {
                setVehicles(response.data.data);
            },
        });
        getManufacturers(
            apiManufacturerRoutes.index.url({ query: { paginate: false } }),
            { onSuccess: (response) => setManufacturers(response.data.data) },
        );
        getCategories(
            apiCategoryRoutes.index.url({ query: { paginate: false } }),
            {
                onSuccess: (response) => setCategories(response.data.data),
            },
        );
    }, []);

    const proceedToOptions = () => {
        if (!selectedVehicle) return;

        router.get(webSetupWizardRoutes.options.url(), {
            location_id,
            vehicle_id: selectedVehicle.id,
        });
    };

    const goBack = () => {
        router.get(webSetupWizardRoutes.location.url());
    };

    const clearFilters = () => {
        setSearchQuery('');
        setFilters({ category: null, manufacturer: null });
    };

    const hasActiveFilters = Boolean(
        searchQuery || filters.category || filters.manufacturer,
    );
    const filteredVehicles = vehicles.filter((vehicle) => {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
            !query ||
            vehicle.name.toLowerCase().includes(query) ||
            vehicle.manufacturer.name.toLowerCase().includes(query) ||
            vehicle.category.name.toLowerCase().includes(query);
        const matchesCategory =
            !filters.category || vehicle.category.id === filters.category.id;
        const matchesManufacturer =
            !filters.manufacturer ||
            vehicle.manufacturer.id === filters.manufacturer.id;

        return matchesSearch && matchesCategory && matchesManufacturer;
    });

    return (
        <UserLayout contentClassName="p-0">
            <Head title="Create Setup - Choose Vehicle" />

            <div className="relative isolate mx-auto max-w-7xl px-4 py-10 pb-36 sm:px-6 sm:py-12 lg:px-8">
                {/* Wizard Hero */}
                <SetupWizardHero
                    step={2}
                    title="Choose your rally vehicle"
                    subTitle="Every great setup also needs a vehicle. Select a vehicle to move further."
                />

                {/* Vehicle Selection */}
                <section className="mx-auto max-w-5xl">
                    {/* Section Heading */}
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="mb-1 text-xs font-semibold tracking-widest text-primary uppercase">
                                Vehicle Library
                            </p>

                            <h2 className="text-xl font-bold text-onSurface sm:text-2xl">
                                Explore rally vehicles
                            </h2>

                            <p className="mt-1 text-sm text-onSurface/60">
                                Find your next vehicle or narrow the list by
                                category and manufacturer.
                            </p>
                        </div>

                        <div className="rounded-full border border-surfaceContainerHigh bg-surfaceContainer/70 px-3 py-1.5 text-xs font-medium text-onSurface/65">
                            {filteredVehicles.length}{' '}
                            {filteredVehicles.length === 1
                                ? 'vehicle'
                                : 'vehicles'}
                        </div>
                    </div>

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
                                onChange={(category) =>
                                    setFilters({ ...filters, category })
                                }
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
                                onChange={(manufacturer) =>
                                    setFilters({
                                        ...filters,
                                        manufacturer,
                                    })
                                }
                            />
                        </Field>
                    </FilterPanel>

                    {/* Vehicle Cards */}
                    <div className="mt-6">
                        {isProcessing ? (
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {[...Array(6)].map((_, i) => (
                                    <VehicleCardSkeleton key={i} />
                                ))}
                            </div>
                        ) : filteredVehicles.length === 0 ? (
                            <FilteredEmptyState
                                entityName="vehicles"
                                title="No vehicles found"
                                description="Check back later for new vehicles"
                                hasActiveFilters={hasActiveFilters}
                                onClearFilters={clearFilters}
                            />
                        ) : (
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {filteredVehicles.map((vehicle) => (
                                    <VehicleCard
                                        key={vehicle.id}
                                        vehicle={vehicle}
                                        mode="selection"
                                        selected={
                                            selectedVehicle?.id === vehicle.id
                                        }
                                        onSelect={setSelectedVehicle}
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
                        {/* Selected Vehicle */}
                        <div
                            className="flex min-w-0 items-center gap-3"
                            aria-live="polite"
                            aria-atomic="true"
                        >
                            <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surface">
                                {selectedVehicle?.imgPath ? (
                                    <img
                                        src={selectedVehicle.imgPath}
                                        alt=""
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <LiaCarSideSolid className="h-5 w-5 text-onSurface/30" />
                                )}
                            </div>

                            <div className="min-w-0">
                                <p className="text-[10px] font-semibold tracking-widest text-onSurface/50 uppercase">
                                    {selectedVehicle
                                        ? 'Selected Vehicle'
                                        : 'Waiting for Selection'}
                                </p>

                                <p className="truncate text-sm font-semibold text-onSurface sm:text-base">
                                    {selectedVehicle?.name ||
                                        'Choose a vehicle to continue'}
                                </p>

                                <p className="truncate text-xs text-onSurface/50">
                                    {selectedVehicle
                                        ? 'Ready for the final configurations'
                                        : 'Select one of the vehicles above'}
                                </p>
                            </div>
                        </div>

                        {/* Navigation Actions */}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <Button
                                onClick={goBack}
                                variant="secondary"
                                appearance="surfaceUnlit"
                                size="lg"
                                className="w-full rounded-xl bg-surfaceContainer px-4 py-3 text-onSurface hover:bg-surfaceContainerHigh sm:w-auto"
                            >
                                <FiChevronLeft />
                                Back
                            </Button>

                            <Button
                                onClick={proceedToOptions}
                                disabled={!selectedVehicle}
                                variant="primary"
                                appearance="solid"
                                size="lg"
                                className="w-full rounded-xl px-5 py-3 sm:w-auto"
                            >
                                Next: Setup Options
                                <FiChevronRight />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
