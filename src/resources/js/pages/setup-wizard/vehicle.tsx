import { useEffect, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head, router } from '@inertiajs/react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';

import { Category, Manufacturer, PaginatedData, Vehicle } from '@/types';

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
import CategoryListbox from '@/components/ui/listboxes/category-list-box';
import ManufacturerListbox from '@/components/ui/listboxes/manufacturer-list-box';

export default function SetupCreateVehicle({
    location_id,
}: {
    location_id: string;
}) {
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
        router.get(webSetupWizardRoutes.options.url(), {
            location_id,
            vehicle_id: selectedVehicle?.id,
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
        <UserLayout>
            <Head title="Create Setup - Choose Vehicle" />

            <div className="mx-auto max-w-7xl px-4 py-12 pb-40 sm:px-6 lg:px-8">
                {/* Progress Steps */}
                <div className="mb-12 text-center">
                    <h1 className="mb-8 text-3xl font-bold text-onSurface">
                        Create New Setup
                    </h1>
                    <div className="mb-6 flex items-center justify-center gap-4">
                        <div className="flex flex-col items-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-surfaceContainer">
                                1
                            </div>
                            <span className="mt-2 text-sm text-onSurface">
                                Location
                            </span>
                        </div>
                        <div className="h-1 w-20 rounded-full bg-primary" />
                        <div className="flex flex-col items-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-surfaceContainer">
                                2
                            </div>
                            <span className="mt-2 text-sm font-medium text-primary">
                                Vehicle
                            </span>
                        </div>
                        <div className="h-1 w-20 rounded-full bg-surfaceContainer" />
                        <div className="flex flex-col items-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surfaceContainer text-lg font-bold text-onSurface">
                                3
                            </div>
                            <span className="mt-2 text-sm text-onSurface">
                                Options
                            </span>
                        </div>
                    </div>
                </div>

                <div className="mx-auto max-w-4xl">
                    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center">
                        {/* Back Button */}
                        <Button
                            onClick={goBack}
                            variant="secondary"
                            appearance="surfaceUnlit"
                            size="lg"
                            className="justify-self-start rounded-xl bg-surfaceContainer px-4 py-2 text-onSurface hover:bg-surfaceContainerHigh"
                        >
                            <FiChevronLeft />
                            Back to Locations
                        </Button>

                        {/* Centered Title */}
                        <h2 className="flex items-center justify-self-center text-xl font-semibold text-onSurface">
                            <LiaCarSideSolid className="mr-2 text-2xl text-primary" />
                            Select Vehicle
                        </h2>

                        {/* Right Spacer */}
                        <div />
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
            </div>
            <div className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-4xl rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/95 p-4 shadow-2xl backdrop-blur-sm sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div
                        className="flex min-w-0 items-center gap-3"
                        aria-live="polite"
                    >
                        {selectedVehicle && (
                            <img
                                src={selectedVehicle.manufacturer.imgPath}
                                alt=""
                                className="h-12 w-12 shrink-0 rounded-lg object-contain"
                            />
                        )}
                        <div className="min-w-0">
                            <p className="text-xs font-medium tracking-wide text-onSurface/60 uppercase">
                                Selected vehicle
                            </p>
                            <p className="truncate font-semibold text-onSurface">
                                {selectedVehicle?.name ||
                                    'Choose a vehicle to continue'}
                            </p>
                        </div>
                    </div>
                    <div className="flex shrink-0 gap-3">
                        <Button
                            onClick={goBack}
                            variant="secondary"
                            appearance="surfaceUnlit"
                            size="lg"
                            className="rounded-xl bg-surfaceContainerHigh px-5 py-3 text-onSurface hover:bg-surfaceContainerHigh/80"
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
                        className="rounded-xl px-5 py-3"
                        >
                            Next: Setup Options
                            <FiChevronRight />
                        </Button>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
