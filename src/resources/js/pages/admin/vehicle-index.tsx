import { useEffect, useRef, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head, router } from '@inertiajs/react';
import { BsTools } from 'react-icons/bs';
import { FiTag } from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';

import { Category, Manufacturer, Vehicle } from '@/types/catalog';
import { PaginatedData } from '@/types/pagination';

import * as webAdminVehicleRoutes from '@/routes/admin/vehicles';

import * as apiCategoryRoutes from '@/routes/api/categories';
import * as apiManufacturerRoutes from '@/routes/api/manufacturers';
import * as apiVehicleRoutes from '@/routes/api/vehicles';

import useAxiosForm from '@/hooks/use-axios-form';

import AdminLayout from '@/layouts/admin-layout';

import FilteredEmptyState from '@/components/filtered-empty-state';
import VehicleShowModal from '@/components/modals/vehicle/vehicle-show-modal';
import Pagination from '@/components/pagination';
import VehicleRow from '@/components/rows/vehicle-row';
import VehicleRowSkeleton from '@/components/skeletons/vehicle-row-skeleton';
import ActiveFilters, {
    ActiveFilter,
} from '@/components/ui/filters/active-filters';
import FilterPanel from '@/components/ui/filters/filter-panel';
import CategoryListbox from '@/components/ui/listboxes/category-list-box';
import ManufacturerListbox from '@/components/ui/listboxes/manufacturer-list-box';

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
                setIsInitialLoading(false);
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

    const hasActiveFilters = Boolean(
        filters.name || filters.category_id || filters.manufacturer_id,
    );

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
                    <FilterPanel
                        searchQuery={filters.name}
                        searchPlaceholder="Search vehicles by name..."
                        onSearchChange={(value) =>
                            onFilterChange('name', value)
                        }
                        isOpen={isFiltersOpen}
                        onToggle={() => setIsFiltersOpen((prev) => !prev)}
                        hasActiveFilters={hasActiveFilters}
                        onClear={clearFilters}
                        onRefresh={() => {
                            fetchVehicles();
                            updateUrlWithFilters(filters);
                        }}
                    >
                        {/* Category Filter */}
                        <Field>
                            <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                Category
                            </Label>

                            <CategoryListbox
                                options={categories}
                                selectedOption={
                                    categories.find(
                                        (category) =>
                                            category.id === filters.category_id,
                                    ) ?? null
                                }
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
                                selectedOption={
                                    manufacturers.find(
                                        (manufacturer) =>
                                            manufacturer.id ===
                                            filters.manufacturer_id,
                                    ) ?? null
                                }
                                onChange={(value) =>
                                    onFilterChange(
                                        'manufacturer_id',
                                        value?.id || '',
                                    )
                                }
                            />
                        </Field>
                    </FilterPanel>

                    {/* Active Filters Display */}
                    <ActiveFilters
                        active={hasActiveFilters}
                        onClear={clearFilters}
                    >
                        {filters.name && (
                            <ActiveFilter
                                label="Search"
                                value={filters.name}
                                onRemove={() => onFilterChange('name', '')}
                            />
                        )}

                        {filters.category_id && (
                            <ActiveFilter
                                label="Category"
                                value={
                                    categories.find(
                                        (c) => c.id === filters.category_id,
                                    )?.name
                                }
                                variant="secondary"
                                onRemove={() =>
                                    onFilterChange('category_id', '')
                                }
                            />
                        )}

                        {filters.manufacturer_id && (
                            <ActiveFilter
                                label="Manufacturer"
                                value={
                                    manufacturers.find(
                                        (m) => m.id === filters.manufacturer_id,
                                    )?.name
                                }
                                variant="tertiary"
                                onRemove={() =>
                                    onFilterChange('manufacturer_id', '')
                                }
                            />
                        )}
                    </ActiveFilters>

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
