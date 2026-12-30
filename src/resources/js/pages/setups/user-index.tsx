import { useEffect, useRef, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head, router } from '@inertiajs/react';
import { BsWrenchAdjustable } from 'react-icons/bs';
import { FiUser } from 'react-icons/fi';

import { Location, User, Vehicle } from '@/types/catalog';
import { PaginatedData } from '@/types/pagination';
import { Setup } from '@/types/setup';

import { SURFACE_CONDITIONS_MAP } from '@/constants';

import * as webUserSetupRoutes from '@/routes/users/setups';

import * as apiLocationRoutes from '@/routes/api/locations';
import * as apiSetupRoutes from '@/routes/api/setups';
import * as apiVehicleRoutes from '@/routes/api/vehicles';

import useAxiosForm from '@/hooks/use-axios-form';

import UserLayout from '@/layouts/user-layout';

import SetupCard from '@/components/cards/setup-card';
import FilteredEmptyState from '@/components/filtered-empty-state';
import Pagination from '@/components/pagination';
import SetupCardSkeleton from '@/components/skeletons/setup-card-skeleton';
import ActiveFilters, {
    ActiveFilter,
} from '@/components/ui/filters/active-filters';
import FilterPanel from '@/components/ui/filters/filter-panel';
import SetupsUserHero from '@/components/ui/heroes/setups-user-hero';
import LocationListbox from '@/components/ui/listboxes/location-list-box';
import SurfaceConditionListbox from '@/components/ui/listboxes/surface-condition-list-box';
import VehicleListbox from '@/components/ui/listboxes/vehicle-list-box';

interface UserSetupIndexProps {
    user: User;
    page?: number;
    vehicle_id?: string;
    location_id?: string;
}

export default function UserSetupIndex({
    user,
    page,
    vehicle_id,
    location_id,
}: UserSetupIndexProps) {
    const { get: getSetups, isProcessing: isProcessingSetups } = useAxiosForm<
        PaginatedData<Setup>
    >([]);
    const { get: getVehicles, isProcessing: isProcessingVehicles } =
        useAxiosForm<PaginatedData<Vehicle>>([]);
    const { get: getLocations, isProcessing: isProcessingLocations } =
        useAxiosForm<PaginatedData<Location>>([]);

    const [setupsData, setSetupsData] = useState<PaginatedData<Setup>>({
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

    // Filters
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [locations, setLocations] = useState<Location[]>([]);

    // Filter states
    const [filters, setFilters] = useState({
        page: page || 1,
        title: '',
        vehicle_id: vehicle_id || '',
        location_id: location_id || '',
        surface_condition: null as string | null,
    });

    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const isInitialMount = useRef(true);

    // Initial data fetch
    useEffect(() => {
        getVehicles(
            apiVehicleRoutes.index.url({ query: { paginate: false } }),
            {
                onSuccess: (response) => {
                    setVehicles(response.data.data);
                },
            },
        );
        getLocations(
            apiLocationRoutes.index.url({ query: { paginate: false } }),
            {
                onSuccess: (response) => {
                    setLocations(response.data.data);
                },
            },
        );

        fetchSetups();
    }, []);

    // Apply filters with debounce
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timeoutId = setTimeout(() => {
            fetchSetups();
            updateUrlWithFilters(filters);
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [filters]);

    /**
     * Update the URL with the current filters.
     * @param newFilters The new filter values.
     */
    const updateUrlWithFilters = (newFilters: typeof filters) => {
        const params: any = {};

        if (newFilters.vehicle_id) params['vehicle_id'] = newFilters.vehicle_id;
        if (newFilters.location_id)
            params['location_id'] = newFilters.location_id;
        if (newFilters.surface_condition) {
            params['surface_condition'] = newFilters.surface_condition;
        }
        if (newFilters.page) params['page'] = newFilters.page;

        // Use Inertia's router to update URL without full page reload
        router.get(webUserSetupRoutes.index.url(user.id), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    /**
     * Fetch setups based on the current filters.
     */
    const fetchSetups = () => {
        const params: any = { user_id: user.id };
        if (filters.page) params['page'] = filters.page;
        if (filters.title) params['title'] = filters.title;
        if (filters.vehicle_id) params['vehicle_id'] = filters.vehicle_id;
        if (filters.location_id) params['location_id'] = filters.location_id;
        if (filters.surface_condition)
            params['surface_condition'] = filters.surface_condition;

        getSetups(apiSetupRoutes.index.url({ query: params }), {
            onSuccess: (response) => {
                setSetupsData(response.data);
                setIsInitialLoading(false);
            },
        });
    };

    /**
     * Handle filter changes.
     * @param key The filter key.
     * @param value The filter value.
     */
    const onFilterChange = (key: string, value: string) => {
        switch (key) {
            case 'page':
                setFilters((prev) => ({ ...prev, page: parseInt(value) }));
                break;
            case 'title':
                setFilters((prev) => ({
                    ...prev,
                    title: value,
                    page: 1,
                }));
                break;
            case 'vehicle_id':
                setFilters((prev) => ({ ...prev, vehicle_id: value, page: 1 }));
                break;
            case 'location_id':
                setFilters((prev) => ({
                    ...prev,
                    location_id: value,
                    page: 1,
                }));
                break;
            case 'surface_condition':
                setFilters((prev) => ({ ...prev, surface_condition: value }));
                break;
            default:
                break;
        }
    };

    const clearFilters = () => {
        setFilters({
            page: 1,
            title: '',
            vehicle_id: '',
            location_id: '',
            surface_condition: null,
        });
    };

    const hasActiveFilters = Boolean(
        filters.vehicle_id ||
        filters.location_id ||
        filters.surface_condition ||
        filters.title,
    );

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

    const selectedVehicle = vehicles.find(
        (vehicle) => vehicle.id === filters.vehicle_id,
    );

    const selectedLocation = locations.find(
        (location) => location.id === filters.location_id,
    );

    return (
        <UserLayout contentClassName="p-0">
            <Head title="My Setups" />

            {/* User Setups Hero */}
            <SetupsUserHero user={user} />

            {/* Content Section */}
            <div className="bg-surface py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Search and Filter Bar */}
                    <FilterPanel
                        searchQuery={filters.title}
                        searchPlaceholder="Search setups by name..."
                        onSearchChange={(value) =>
                            onFilterChange('title', value)
                        }
                        isOpen={isFiltersOpen}
                        onToggle={() => setIsFiltersOpen((prev) => !prev)}
                        hasActiveFilters={hasActiveFilters}
                        onClear={clearFilters}
                        filtersClassName="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
                    >
                        {/* Vehicle Filter */}
                        <Field>
                            <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                Vehicle
                            </Label>

                            <VehicleListbox
                                options={vehicles}
                                selectedOption={
                                    vehicles.find(
                                        (vehicle) =>
                                            vehicle.id === filters.vehicle_id,
                                    ) ?? null
                                }
                                onChange={(vehicle) =>
                                    onFilterChange(
                                        'vehicle_id',
                                        vehicle?.id ?? '',
                                    )
                                }
                            />
                        </Field>

                        {/* Location Filter */}
                        <Field>
                            <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                Location
                            </Label>

                            <LocationListbox
                                options={locations}
                                selectedOption={
                                    locations.find(
                                        (location) =>
                                            location.id === filters.location_id,
                                    ) ?? null
                                }
                                onChange={(location) =>
                                    onFilterChange(
                                        'location_id',
                                        location?.id ?? '',
                                    )
                                }
                            />
                        </Field>

                        {/* Surface Condition Filter */}
                        <Field>
                            <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                Surface Condition
                            </Label>

                            <SurfaceConditionListbox
                                options={Object.keys(SURFACE_CONDITIONS_MAP)}
                                selectedOption={filters.surface_condition}
                                onChange={(option) =>
                                    onFilterChange(
                                        'surface_condition',
                                        option ?? '',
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
                        {/* Search */}
                        {filters.title && (
                            <ActiveFilter
                                label="Search"
                                value={filters.title}
                                onRemove={() => onFilterChange('title', '')}
                            />
                        )}

                        {/* Vehicle */}
                        {filters.vehicle_id && (
                            <ActiveFilter
                                label="Vehicle"
                                value={
                                    selectedVehicle
                                        ? `${selectedVehicle.manufacturer.name} ${selectedVehicle.name}`
                                        : filters.vehicle_id
                                }
                                onRemove={() =>
                                    onFilterChange('vehicle_id', '')
                                }
                            />
                        )}

                        {/* Location */}
                        {filters.location_id && (
                            <ActiveFilter
                                label="Location"
                                variant="secondary"
                                value={
                                    selectedLocation?.name ??
                                    filters.location_id
                                }
                                onRemove={() =>
                                    onFilterChange('location_id', '')
                                }
                            />
                        )}

                        {/* Surface Condition */}
                        {filters.surface_condition && (
                            <ActiveFilter
                                label="Surface"
                                variant="tertiary"
                                value={
                                    SURFACE_CONDITIONS_MAP[
                                        filters.surface_condition
                                    ]?.text ?? filters.surface_condition
                                }
                                onRemove={() =>
                                    onFilterChange('surface_condition', '')
                                }
                            />
                        )}
                    </ActiveFilters>

                    {/* Results Heading */}
                    <div className="mt-10 mb-6 flex flex-col gap-3 border-b border-surfaceContainerHigh pb-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-primary uppercase">
                                The setup library
                            </p>

                            <h2 className="text-2xl font-bold text-onSurface">
                                Available Setups
                            </h2>
                        </div>

                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-surfaceContainerHigh bg-surfaceContainer px-4 py-2 text-sm font-medium text-onSurface/70">
                            <BsWrenchAdjustable />
                            {setupsData.meta.total} setup
                            {setupsData.meta.total !== 1 ? 's' : ''}
                        </span>
                    </div>

                    {/* Setups Grid */}
                    {isInitialLoading || isProcessingSetups ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {[...Array(6)].map((_, i) => (
                                <SetupCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : setupsData.data.length === 0 ? (
                        <FilteredEmptyState
                            entityName="setups"
                            title={`No setups found for ${user.username}`}
                            description="Come back later to see if new setups have been created"
                            icon={<BsWrenchAdjustable />}
                            hasActiveFilters={hasActiveFilters}
                            onClearFilters={clearFilters}
                        />
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {setupsData.data.map((setup) => (
                                <SetupCard
                                    key={setup.id}
                                    setup={setup}
                                    image="vehicle"
                                />
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {setupsData.meta && setupsData.meta.total > 0 && (
                        <Pagination
                            meta={setupsData.meta}
                            links={setupsData.links}
                            onPageChange={onPageChange}
                        />
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
