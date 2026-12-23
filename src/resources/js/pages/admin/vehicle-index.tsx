import { useEffect, useRef, useState } from 'react';

import { Field, Label, Select } from '@headlessui/react';
import { Head, router } from '@inertiajs/react';
import { BsTools } from 'react-icons/bs';
import {
    FiFilter,
    FiPlus,
    FiRefreshCw,
    FiSearch,
    FiTag,
    FiX,
} from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';

import { Category, Manufacturer, PaginatedData, Vehicle } from '@/types';

import * as webAdminVehicleRoutes from '@/routes/admin/vehicles';

import * as apiCategoryRoutes from '@/routes/api/categories';
import * as apiManufacturerRoutes from '@/routes/api/manufacturers';
import * as apiVehicleRoutes from '@/routes/api/vehicles';

import useAxiosForm from '@/hooks/use-axios-form';

import AdminLayout from '@/layouts/admin-layout';

import FilteredEmptyState from '@/components/filtered-empty-state';
import CategoryListbox from '@/components/form/category-list-box';
import ManufacturerListbox from '@/components/form/manufacturer-list-box';
import TextInput from '@/components/form/text-input';
import VehicleShowModal from '@/components/modals/vehicle/vehicle-show-modal';
import Pagination from '@/components/pagination';
import VehicleRow from '@/components/rows/vehicle-row';
import VehicleRowSkeleton from '@/components/skeletons/vehicle-row-skeleton';

interface VehicleIndexProps {
    page?: number;
    category_id?: string;
    manufacturer_id?: string;
}

const VehicleIndex = ({
    page,
    category_id,
    manufacturer_id,
}: VehicleIndexProps) => {
    const { get, isProcessing } = useAxiosForm<PaginatedData<Vehicle>>([]);
    const { get: getCategories } = useAxiosForm<PaginatedData<Category>>([]);
    const { get: getManufacturers } = useAxiosForm<PaginatedData<Manufacturer>>(
        [],
    );

    const [vehiclesData, setVehiclesData] = useState<PaginatedData<Vehicle>>({
        data: [],
        links: {},
        meta: {
            current_page: 1,
            from: 0,
            last_page: 1,
            links: [],
            path: '',
            per_page: 15,
            to: 0,
            total: 0,
        },
    });

    const [categories, setCategories] = useState<Category[]>([]);
    const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(
        null,
    );
    const [isShowOpen, setIsShowOpen] = useState(false);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    // Filter states
    const [filters, setFilters] = useState({
        page: page || 1,
        name: '',
        category_id: category_id || '',
        manufacturer_id: manufacturer_id || '',
    });

    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const isInitialMount = useRef(true);

    // Initial data fetch
    useEffect(() => {
        fetchVehicles();
        fetchCategories();
        fetchManufacturers();
    }, []);

    // Apply filters when they change
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timeoutId = setTimeout(() => {
            fetchVehicles();
            updateUrlWithFilters(filters);
        }, 300); // Debounce search

        return () => clearTimeout(timeoutId);
    }, [filters]);

    /**
     * Update the URL with the current filters.
     * @param newFilters The new filter values.
     */
    const updateUrlWithFilters = (newFilters: typeof filters) => {
        const params: any = {};

        if (newFilters.category_id)
            params['category_id'] = newFilters.category_id;
        if (newFilters.manufacturer_id)
            params['manufacturer_id'] = newFilters.manufacturer_id;
        if (newFilters.page) params['page'] = newFilters.page;

        // Use Inertia's router to update URL without full page reload
        router.get(webAdminVehicleRoutes.index.url(), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    /**
     * Fetch vehicles from the API.
     * @param url The API endpoint URL.
     */
    const fetchVehicles = async (url?: string) => {
        const params = new URLSearchParams();

        // Add current filters to the request
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.name) params.append('name', filters.name);
        if (filters.category_id)
            params.append('category_id', filters.category_id);
        if (filters.manufacturer_id)
            params.append('manufacturer_id', filters.manufacturer_id);

        // Add pagination parameters if it's a new URL
        if (url) {
            const urlObj = new URL(url);
            urlObj.searchParams.forEach((value, key) => {
                params.append(key, value);
            });
        }

        const finalUrl = url
            ? `${url.split('?')[0]}?${params.toString()}`
            : `${apiVehicleRoutes.index.url()}?${params.toString()}`;

        get(finalUrl, {
            onSuccess: (response) => {
                setVehiclesData(response.data);
                setIsInitialLoading(false);
            },
            onError: (error) => {
                console.error('Error fetching vehicles:', error);
            },
        });
    };

    /**
     * Fetch categories from the API.
     */
    const fetchCategories = async () => {
        getCategories(
            apiCategoryRoutes.index.url({ query: { paginate: false } }),
            {
                onSuccess: (response) => {
                    setCategories(response.data.data);
                },
            },
        );
    };

    /**
     * Fetch manufacturers from the API.
     */
    const fetchManufacturers = async () => {
        getManufacturers(
            apiManufacturerRoutes.index.url({ query: { paginate: false } }),
            {
                onSuccess: (response) => {
                    setManufacturers(response.data.data);
                },
            },
        );
    };

    /**
     * Open the show vehicle modal.
     * @param vehicle The vehicle to show.
     */
    const onShowVehicle = (vehicle: Vehicle) => {
        setSelectedVehicle(vehicle);
        setIsShowOpen(true);
    };

    /**
     * Handle filter changes.
     * @param key The filter key.
     * @param value The filter value.
     */
    const onFilterChange = (key: string, value: string) => {
        switch (key) {
            case 'name':
                setFilters((prev) => ({ ...prev, name: value }));
                break;
            case 'category_id':
                setFilters((prev) => ({
                    ...prev,
                    category_id: value,
                    page: 1,
                }));
                break;
            case 'manufacturer_id':
                setFilters((prev) => ({
                    ...prev,
                    manufacturer_id: value,
                    page: 1,
                }));
                break;
            default:
                break;
        }
    };

    /**
     * Clear all filters.
     */
    const clearFilters = () => {
        const newFilters = {
            page: 1,
            name: '',
            category_id: '',
            manufacturer_id: '',
        };
        setFilters(newFilters);
    };

    /**
     * Handle pagination.
     * @param url The pagination URL.
     */
    const onPageChange = (url: string) => {
        const urlObj = new URL(url);
        const page = urlObj.searchParams.get('page');
        if (page) {
            setFilters((prev) => ({
                ...prev,
                page: parseInt(page),
            }));
        }
    };

    const hasActiveFilters =
        filters.name || filters.category_id || filters.manufacturer_id;

    return (
        <AdminLayout>
            <Head title="Vehicles" />

            <div className="py-6">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header Section */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-onSurface">
                                Vehicle Management
                            </h1>
                            <p className="mt-1 text-onSurface/70">
                                Manage all vehicles of the game
                            </p>
                        </div>
                    </div>

                    {/* Search and Filter Bar */}
                    <div className="mb-6 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-4">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <div className="relative flex-1">
                                <TextInput
                                    type="text"
                                    name="search"
                                    placeholder="Search vehicles by name..."
                                    value={filters.name}
                                    onChange={(e) =>
                                        onFilterChange('name', e.target.value)
                                    }
                                    icon={
                                        <FiSearch className="text-onSurface/50" />
                                    }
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
                            <button
                                onClick={() => {
                                    fetchVehicles();
                                    updateUrlWithFilters(filters);
                                }}
                                className="flex items-center rounded-lg border border-surfaceContainerHigh bg-surface px-4 py-3 transition-colors duration-200 hover:border-primary/30"
                            >
                                <FiRefreshCw className="text-onSurface/70" />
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
                                            selectedOption={categories.find(
                                                (category) =>
                                                    category.id ===
                                                    filters.category_id,
                                            )!!}
                                            onChange={(value) =>
                                                onFilterChange(
                                                    'category_id',
                                                    value?.id || '',
                                                )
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
                                            selectedOption={manufacturers.find(
                                                (manufacturer) =>
                                                    manufacturer.id ===
                                                    filters.manufacturer_id,
                                            )!!}
                                            onChange={(value) =>
                                                onFilterChange(
                                                    'manufacturer_id',
                                                    value?.id || '',
                                                )
                                            }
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
                                {filters.name && (
                                    <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                                        Name: {filters.name}
                                        <button
                                            onClick={() =>
                                                onFilterChange('name', '')
                                            }
                                            className="hover:text-primary-800 ml-2"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </span>
                                )}
                                {filters.category_id && (
                                    <span className="inline-flex items-center rounded-full bg-secondary/10 px-3 py-1 text-sm text-secondary">
                                        Category:{' '}
                                        {
                                            categories.find(
                                                (c) =>
                                                    c.id ===
                                                    filters.category_id,
                                            )?.name
                                        }
                                        <button
                                            onClick={() =>
                                                onFilterChange(
                                                    'category_id',
                                                    '',
                                                )
                                            }
                                            className="hover:text-secondary-800 ml-2"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </span>
                                )}
                                {filters.manufacturer_id && (
                                    <span className="inline-flex items-center rounded-full bg-tertiary/10 px-3 py-1 text-sm text-tertiary">
                                        Manufacturer:{' '}
                                        {
                                            manufacturers.find(
                                                (m) =>
                                                    m.id ===
                                                    filters.manufacturer_id,
                                            )?.name
                                        }
                                        <button
                                            onClick={() =>
                                                onFilterChange(
                                                    'manufacturer_id',
                                                    '',
                                                )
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

                    {/* Stats Cards */}
                    <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-primary/10 p-3">
                                    <LiaCarSideSolid className="text-xl text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm text-onSurface/70">
                                        Total Vehicles
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {vehiclesData.meta.total}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-secondary/10 p-3">
                                    <FiTag className="text-xl text-secondary" />
                                </div>
                                <div>
                                    <p className="text-sm text-onSurface/70">
                                        Active Categories
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {
                                            new Set(
                                                vehiclesData.data.map(
                                                    (v) => v.category.id,
                                                ),
                                            ).size
                                        }
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-tertiary/10 p-3">
                                    <BsTools className="text-xl text-tertiary" />
                                </div>
                                <div>
                                    <p className="text-sm text-onSurface/70">
                                        Manufacturers
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {
                                            new Set(
                                                vehiclesData.data.map(
                                                    (v) => v.manufacturer.id,
                                                ),
                                            ).size
                                        }
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Vehicles Grid */}
                    <div className="space-y-4">
                        {isInitialLoading || isProcessing ? (
                            Array.from({ length: 6 }).map((_, i) => (
                                <VehicleRowSkeleton key={i} />
                            ))
                        ) : vehiclesData.data.length === 0 ? (
                            <FilteredEmptyState
                                entityName="vehicles"
                                icon={<LiaCarSideSolid />}
                                hasActiveFilters={hasActiveFilters}
                                onClearFilters={clearFilters}
                            />
                        ) : (
                            vehiclesData.data.map((vehicle) => (
                                <VehicleRow
                                    key={vehicle.id}
                                    vehicle={vehicle}
                                    onShowVehicle={onShowVehicle}
                                />
                            ))
                        )}
                    </div>

                    {/* Pagination */}
                    {vehiclesData.meta && vehiclesData.meta.total > 0 && (
                        <Pagination
                            meta={vehiclesData.meta}
                            links={vehiclesData.links}
                            onPageChange={onPageChange}
                        />
                    )}

                    {/* Modals */}
                    <VehicleShowModal
                        isOpen={isShowOpen}
                        vehicle={selectedVehicle}
                        onClose={() => setIsShowOpen(false)}
                    />
                </div>
            </div>
        </AdminLayout>
    );
};

export default VehicleIndex;
