import { useEffect, useRef, useState } from 'react';

import { Field, Label } from '@headlessui/react';
import { Head, router, usePage } from '@inertiajs/react';
import { BsWrenchAdjustable } from 'react-icons/bs';
import { FiAlertTriangle } from 'react-icons/fi';

import { Location, Vehicle } from '@/types/catalog';
import { PaginatedData } from '@/types/pagination';
import { SetupSummary } from '@/types/setup';

import { SURFACE_CONDITIONS_MAP } from '@/constants';

import * as webProfileSetupRoutes from '@/routes/profile/setups';
import * as webSetupRevisionRoutes from '@/routes/setups/revise';

import * as apiLocationRoutes from '@/routes/api/locations';
import * as apiProfileSetupRoutes from '@/routes/api/profile/setups';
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
import SetupsProfileHero from '@/components/ui/heroes/setups-profile-hero';
import LocationListbox from '@/components/ui/listboxes/location-list-box';
import SurfaceConditionListbox from '@/components/ui/listboxes/surface-condition-list-box';
import VehicleListbox from '@/components/ui/listboxes/vehicle-list-box';

type SetupView = 'visible' | 'revision';

interface ProfileSetupIndexProps {
    page?: number;
    vehicle_id?: string;
    location_id?: string;
}

export default function ProfileSetupIndex({
    page,
    vehicle_id,
    location_id,
}: ProfileSetupIndexProps) {
    const { props } = usePage();

    const setupQuota = props.auth.user?.setupQuota;

    const { get: getSetups, isProcessing: isProcessingSetups } = useAxiosForm<
        PaginatedData<SetupSummary>
    >([]);
    const {
        get: getSetupsNeedingRevision,
        isProcessing: isProcessingRevisionSetups,
    } = useAxiosForm<PaginatedData<SetupSummary>>([]);
    const { get: getVehicles, isProcessing: isProcessingVehicles } =
        useAxiosForm<PaginatedData<Vehicle>>([]);
    const { get: getLocations, isProcessing: isProcessingLocations } =
        useAxiosForm<PaginatedData<Location>>([]);

    const [setupsData, setSetupsData] = useState<PaginatedData<SetupSummary>>({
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
    const [setupsNeedingRevisionData, setSetupsNeedingRevisionData] = useState<
        PaginatedData<SetupSummary>
    >({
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

    // Active view
    const [activeView, setActiveView] = useState<SetupView>('visible');

    // Revision view
    const [revisionPage, setRevisionPage] = useState(1);
    const hasSetupsNeedingRevision = setupsNeedingRevisionData.meta.total > 0;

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
        fetchSetupsNeedingRevision();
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
        router.get(webProfileSetupRoutes.index(), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    /**
     * Fetch setups based on the current filters.
     */
    const fetchSetups = () => {
        const params: any = { needs_revision: false };
        if (filters.page) params['page'] = filters.page;
        if (filters.title) params['title'] = filters.title;
        if (filters.vehicle_id) params['vehicle_id'] = filters.vehicle_id;
        if (filters.location_id) params['location_id'] = filters.location_id;
        if (filters.surface_condition)
            params['surface_condition'] = filters.surface_condition;

        getSetups(apiProfileSetupRoutes.index.url({ query: params }), {
            onSuccess: (response) => {
                setSetupsData(response.data);
                setIsInitialLoading(false);
            },
        });
    };

    /**
     * Fetch setups that need revision.
     */
    const fetchSetupsNeedingRevision = (page = 1) => {
        const params: any = {
            needs_revision: true,
            page,
        };

        getSetupsNeedingRevision(
            apiProfileSetupRoutes.index.url({ query: params }),
            {
                onSuccess: (response) => {
                    setSetupsNeedingRevisionData(response.data);
                },
            },
        );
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

    /**
     * Handle pagination for setups requiring revision.
     * @param url The pagination URL.
     */
    const onRevisionPageChange = (url: string) => {
        const urlObj = new URL(url);
        const page = urlObj.searchParams.get('page');

        if (!page) return;

        const nextPage = parseInt(page, 10);

        if (!Number.isNaN(nextPage)) {
            setRevisionPage(nextPage);
            fetchSetupsNeedingRevision(nextPage);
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

            {/* Profile Setups Hero */}
            <SetupsProfileHero setupQuota={setupQuota!} />

            {/* Content Section */}
            <div className="bg-surface py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Revision Warning */}
                    {hasSetupsNeedingRevision && (
                        <div className="mb-6 rounded-xl border border-warning/30 bg-warning/5 p-5">
                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-warning/10 p-2 text-warning">
                                    <FiAlertTriangle size={22} />
                                </div>

                                <div className="flex-1">
                                    <h2 className="text-lg font-semibold text-onSurface">
                                        Some setups need your attention
                                    </h2>

                                    <p className="mt-1 text-sm text-onSurface/70">
                                        The game has been updated, and some of
                                        your setups couldn't be automatically
                                        migrated to the new version. Review and
                                        revise them to make them publicly
                                        visible again.
                                    </p>

                                    <p className="mt-2 text-sm font-medium text-warning">
                                        {setupsNeedingRevisionData.meta.total}{' '}
                                        setup
                                        {setupsNeedingRevisionData.meta
                                            .total !== 1
                                            ? 's'
                                            : ''}{' '}
                                        requiring revision
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Setup Collection Selector */}
                    <div
                        className="mb-6 flex w-full rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-1.5"
                        role="group"
                        aria-label="Setup collection"
                    >
                        <button
                            type="button"
                            onClick={() => setActiveView('visible')}
                            aria-pressed={activeView === 'visible'}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                                activeView === 'visible'
                                    ? 'bg-primary text-surfaceContainer shadow-sm'
                                    : 'text-onSurface/70 hover:bg-surfaceContainerHigh hover:text-onSurface'
                            } `}
                        >
                            <span>Visible setups</span>

                            <span
                                className={`rounded-full px-2 py-0.5 text-xs ${
                                    activeView === 'visible'
                                        ? 'bg-surfaceContainer/20'
                                        : 'bg-surfaceContainerHigh'
                                } `}
                            >
                                {setupsData.meta.total}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveView('revision')}
                            aria-pressed={activeView === 'revision'}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                                activeView === 'revision'
                                    ? 'bg-primary text-surfaceContainer shadow-sm'
                                    : 'text-onSurface/70 hover:bg-surfaceContainerHigh hover:text-onSurface'
                            } `}
                        >
                            <span>Requiring revision</span>

                            <span
                                className={`rounded-full px-2 py-0.5 text-xs ${
                                    activeView === 'revision'
                                        ? 'bg-surfaceContainer/20'
                                        : hasSetupsNeedingRevision
                                          ? 'bg-warning/10 text-warning'
                                          : 'bg-surfaceContainerHigh'
                                } `}
                            >
                                {setupsNeedingRevisionData.meta.total}
                            </span>
                        </button>
                    </div>

                    {activeView === 'visible' && (
                        <>
                            {/* Search and Filter Bar */}
                            <FilterPanel
                                searchQuery={filters.title}
                                searchPlaceholder="Search setups by name..."
                                onSearchChange={(value) =>
                                    onFilterChange('title', value)
                                }
                                isOpen={isFiltersOpen}
                                onToggle={() =>
                                    setIsFiltersOpen((prev) => !prev)
                                }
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
                                                    vehicle.id ===
                                                    filters.vehicle_id,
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
                                                    location.id ===
                                                    filters.location_id,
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
                                        options={Object.keys(
                                            SURFACE_CONDITIONS_MAP,
                                        )}
                                        selectedOption={
                                            filters.surface_condition
                                        }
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
                                        onRemove={() =>
                                            onFilterChange('title', '')
                                        }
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
                                            onFilterChange(
                                                'surface_condition',
                                                '',
                                            )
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
                                    title={
                                        hasActiveFilters
                                            ? 'No setups found'
                                            : "You haven't created any setups yet"
                                    }
                                    description={
                                        hasActiveFilters
                                            ? "Try adjusting your filters to find what you're looking for."
                                            : 'Get started by creating your first setup'
                                    }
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
                        </>
                    )}

                    {activeView === 'revision' && (
                        <section>
                            {isProcessingRevisionSetups &&
                            setupsNeedingRevisionData.data.length === 0 ? (
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {[...Array(3)].map((_, i) => (
                                        <SetupCardSkeleton key={i} />
                                    ))}
                                </div>
                            ) : setupsNeedingRevisionData.data.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="mb-4 rounded-full bg-surfaceContainer p-4 text-onSurface/50">
                                        <BsWrenchAdjustable size={28} />
                                    </div>

                                    <h3 className="text-lg font-semibold text-onSurface">
                                        No setups require revision
                                    </h3>

                                    <p className="mt-2 max-w-md text-sm text-onSurface/60">
                                        All your setups are compatible with the
                                        current game version. You're all caught
                                        up!
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Results Heading */}
                                    <div className="mt-10 mb-6 flex flex-col gap-3 border-b border-surfaceContainerHigh pb-4 sm:flex-row sm:items-end sm:justify-between">
                                        <div>
                                            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-primary uppercase">
                                                The setup library
                                            </p>

                                            <h2 className="text-2xl font-bold text-onSurface">
                                                Awaiting Revision
                                            </h2>
                                        </div>

                                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-surfaceContainerHigh bg-surfaceContainer px-4 py-2 text-sm font-medium text-onSurface/70">
                                            <BsWrenchAdjustable />
                                            {
                                                setupsNeedingRevisionData.meta
                                                    .total
                                            }{' '}
                                            setup
                                            {setupsNeedingRevisionData.meta
                                                .total !== 1
                                                ? 's'
                                                : ''}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                        {setupsNeedingRevisionData.data.map(
                                            (setup) => (
                                                <SetupCard
                                                    key={setup.id}
                                                    setup={setup}
                                                    primaryAction={{
                                                        label: 'Revise Setup',
                                                        href: webSetupRevisionRoutes.configuration.url(
                                                            setup.id,
                                                        ),
                                                        tone: 'warning',
                                                    }}
                                                />
                                            ),
                                        )}
                                    </div>

                                    <Pagination
                                        meta={setupsNeedingRevisionData.meta}
                                        links={setupsNeedingRevisionData.links}
                                        onPageChange={onRevisionPageChange}
                                    />
                                </>
                            )}
                        </section>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
