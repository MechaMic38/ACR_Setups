import { useEffect, useRef, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head, router } from '@inertiajs/react';
import { FiGlobe, FiMapPin, FiPackage } from 'react-icons/fi';

import { Location } from '@/types/catalog';
import { PaginatedData } from '@/types/pagination';

import { SURFACE_TYPES_MAP } from '@/constants';

import * as webAdminLocationRoutes from '@/routes/admin/locations';

import * as apiLocationRoutes from '@/routes/api/locations';

import useAxiosForm from '@/hooks/use-axios-form';

import AdminLayout from '@/layouts/admin-layout';

import FilteredEmptyState from '@/components/filtered-empty-state';
import LocationShowModal from '@/components/modals/location/location-show-modal';
import Pagination from '@/components/pagination';
import LocationRow from '@/components/rows/location-row';
import LocationRowSkeleton from '@/components/skeletons/location-row-skeleton';
import ActiveFilters, {
    ActiveFilter,
} from '@/components/ui/filters/active-filters';
import FilterPanel from '@/components/ui/filters/filter-panel';
import SurfaceTypeListbox from '@/components/ui/listboxes/surface-type-list-box';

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
        surface_type: surface_type || (null as string | null),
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
                setIsInitialLoading(false);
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
            surface_type: null,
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

    const hasActiveFilters = Boolean(filters.name || filters.surface_type);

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
                    <FilterPanel
                        searchQuery={filters.name}
                        searchPlaceholder="Search locations by name..."
                        onSearchChange={(value) =>
                            onFilterChange('name', value)
                        }
                        isOpen={isFiltersOpen}
                        onToggle={() => setIsFiltersOpen((prev) => !prev)}
                        hasActiveFilters={hasActiveFilters}
                        onClear={clearFilters}
                        onRefresh={() => fetchLocations()}
                    >
                        {/* Surface Type Filter */}
                        <Field>
                            <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                Surface Type
                            </Label>
                            <SurfaceTypeListbox
                                options={Object.keys(SURFACE_TYPES_MAP)}
                                selectedOption={filters.surface_type}
                                onChange={(value) =>
                                    onFilterChange('surface_type', value || '')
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

                        {filters.surface_type && (
                            <ActiveFilter
                                label="Surface Type"
                                value={
                                    SURFACE_TYPES_MAP[filters.surface_type]
                                        ?.text || filters.surface_type
                                }
                                variant="tertiary"
                                onRemove={() =>
                                    onFilterChange('surface_type', '')
                                }
                            />
                        )}
                    </ActiveFilters>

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
