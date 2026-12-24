import { useEffect, useRef, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head, router } from '@inertiajs/react';
import {
    FiFilter,
    FiGlobe,
    FiMapPin,
    FiPackage,
    FiPlus,
    FiRefreshCw,
    FiSearch,
    FiX,
} from 'react-icons/fi';

import { Location, PaginatedData } from '@/types';

import { SURFACE_TYPES_MAP } from '@/constants';

import * as webAdminLocationRoutes from '@/routes/admin/locations';

import * as apiLocationRoutes from '@/routes/api/locations';

import useAxiosForm from '@/hooks/use-axios-form';

import AdminLayout from '@/layouts/admin-layout';

import FilteredEmptyState from '@/components/filtered-empty-state';
import SurfaceTypeListbox from '@/components/form/surface-type-list-box';
import TextInput from '@/components/form/text-input';
import LocationShowModal from '@/components/modals/location/location-show-modal';
import Pagination from '@/components/pagination';
import LocationRow from '@/components/rows/location-row';
import LocationRowSkeleton from '@/components/skeletons/location-row-skeleton';

interface LocationIndexProps {
    page?: number;
    surface_type?: string;
}

const LocationIndex = ({ page, surface_type }: LocationIndexProps) => {
    const { get, isProcessing } = useAxiosForm<PaginatedData<Location>>([]);
    const [locationsData, setLocationsData] = useState<PaginatedData<Location>>(
        {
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
        },
    );

    const [selectedLocation, setSelectedLocation] = useState<Location | null>(
        null,
    );
    const [isShowOpen, setIsShowOpen] = useState(false);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const isInitialMount = useRef(true);

    // Filter states - initialize from URL parameters
    const [filters, setFilters] = useState({
        page: page || 1,
        name: '',
        surface_type: surface_type || '',
    });

    // Initial data fetch
    useEffect(() => {
        fetchLocations();
    }, []);

    // Apply filters when they change
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timeoutId = setTimeout(() => {
            fetchLocations();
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

        if (newFilters.name) params['name'] = newFilters.name;
        if (newFilters.surface_type)
            params['surface_type'] = newFilters.surface_type;
        if (newFilters.page) params['page'] = newFilters.page;

        router.get(webAdminLocationRoutes.index.url(), params, {
            preserveState: true,
            replace: true,
        });
    };

    /**
     * Fetch locations from the API.
     * @param url The API endpoint URL (optional).
     */
    const fetchLocations = async (url?: string) => {
        const params = new URLSearchParams();

        // Add current filters to the request
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.name) params.append('name', filters.name);
        if (filters.surface_type)
            params.append('surface_type', filters.surface_type);

        // Add pagination parameters if it's a new URL
        if (url) {
            const urlObj = new URL(url);
            urlObj.searchParams.forEach((value, key) => {
                params.append(key, value);
            });
        }

        const finalUrl = url
            ? `${url.split('?')[0]}?${params.toString()}`
            : `${apiLocationRoutes.index.url()}?${params.toString()}`;

        get(finalUrl, {
            onSuccess: (response) => {
                setLocationsData(response.data);
                setIsInitialLoading(false);
            },
            onError: (error) => {
                console.error('Error fetching locations:', error);
            },
        });
    };

    /**
     * Open the show location modal.
     * @param location The location to show.
     */
    const onShowLocation = (location: Location) => {
        setSelectedLocation(location);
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
                setFilters((prev) => ({
                    ...prev,
                    name: value,
                }));
                break;
            case 'surface_type':
                setFilters((prev) => ({
                    ...prev,
                    surface_type: value,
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
            surface_type: '',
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

    const hasActiveFilters = filters.name || filters.surface_type;

    return (
        <AdminLayout>
            <Head title="Locations" />

            <div className="py-6">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header Section */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-onSurface">
                                Location Management
                            </h1>
                            <p className="mt-1 text-onSurface/70">
                                Manage all racing locations.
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
                                    placeholder="Search locations by name..."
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
                                onClick={() => fetchLocations()}
                                className="flex items-center rounded-lg border border-surfaceContainerHigh bg-surface px-4 py-3 transition-colors duration-200 hover:border-primary/30"
                            >
                                <FiRefreshCw className="text-onSurface/70" />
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
                                            selectedOption={
                                                filters.surface_type
                                            }
                                            onChange={(value) =>
                                                onFilterChange(
                                                    'surface_type',
                                                    value || '',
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
                                {filters.surface_type && (
                                    <span className="inline-flex items-center rounded-full bg-secondary/10 px-3 py-1 text-sm text-secondary">
                                        Surface:{' '}
                                        {SURFACE_TYPES_MAP[
                                            filters.surface_type as keyof typeof SURFACE_TYPES_MAP
                                        ]?.text || filters.surface_type}
                                        <button
                                            onClick={() =>
                                                onFilterChange(
                                                    'surface_type',
                                                    '',
                                                )
                                            }
                                            className="hover:text-secondary-800 ml-2"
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
                                    <FiMapPin className="text-xl text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm text-onSurface/70">
                                        Total Locations
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {locationsData.meta.total}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-secondary/10 p-3">
                                    <FiGlobe className="text-xl text-secondary" />
                                </div>
                                <div>
                                    <p className="text-sm text-onSurface/70">
                                        Active Locations
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {locationsData.data.length}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-tertiary/10 p-3">
                                    <FiPackage className="text-xl text-tertiary" />
                                </div>
                                <div>
                                    <p className="text-sm text-onSurface/70">
                                        Per Page
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {locationsData.meta.per_page}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Locations Grid */}
                    <div className="space-y-4">
                        {isInitialLoading || isProcessing ? (
                            Array.from({ length: 6 }).map((_, i) => (
                                <LocationRowSkeleton key={i} />
                            ))
                        ) : locationsData.data.length === 0 ? (
                            <FilteredEmptyState
                                entityName="locations"
                                icon={<FiMapPin />}
                                hasActiveFilters={hasActiveFilters}
                                onClearFilters={clearFilters}
                            />
                        ) : (
                            locationsData.data.map((location) => (
                                <LocationRow
                                    key={location.id}
                                    location={location}
                                    onShowLocation={onShowLocation}
                                />
                            ))
                        )}
                    </div>

                    {/* Pagination */}
                    {locationsData.meta && locationsData.meta.total > 0 && (
                        <Pagination
                            meta={locationsData.meta}
                            links={locationsData.links}
                            onPageChange={onPageChange}
                        />
                    )}

                    {/* Modals */}
                    <LocationShowModal
                        isOpen={isShowOpen}
                        location={selectedLocation}
                        onClose={() => setIsShowOpen(false)}
                    />
                </div>
            </div>
        </AdminLayout>
    );
};

export default LocationIndex;
