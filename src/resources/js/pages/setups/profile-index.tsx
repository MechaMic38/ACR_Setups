import * as webProfileSetupRoutes from "@/routes/profile/setups";
import * as webSetupRevisionRoutes from "@/routes/setups/revise";
import * as webSetupWizardRoutes from "@/routes/setups/create";
import * as apiLocationRoutes from "@/routes/api/locations";
import * as apiProfileSetupRoutes from "@/routes/api/profile/setups";
import * as apiVehicleRoutes from "@/routes/api/vehicles";
import { Head, Link, router, usePage } from "@inertiajs/react";
import UserLayout from "@/layouts/user-layout";
import useAxiosForm from "@/hooks/use-axios-form";
import { useEffect, useRef, useState } from "react";
import {
    FiFilter,
    FiX,
    FiSearch,
    FiPlus,
    FiAlertTriangle,
} from "react-icons/fi";
import { BsWrenchAdjustable } from "react-icons/bs";
import { PaginatedData, Setup, Vehicle, Location } from "@/types";
import { SURFACE_CONDITIONS_MAP } from "@/constants";
import TextInput from "@/components/form/text-input";
import { Field, Label } from "@headlessui/react";
import VehicleListbox from "@/components/form/vehicle-list-box";
import LocationListbox from "@/components/form/location-list-box";
import SurfaceConditionListbox from "@/components/form/surface-condition-list-box";
import SetupCard from "@/components/cards/setup-card";
import SetupCardSkeleton from "@/components/skeletons/setup-card-skeleton";
import FilteredEmptyState from "@/components/filtered-empty-state";
import Pagination from "@/components/pagination";

type SetupView = "visible" | "revision";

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
    const { get: getSetups, isProcessing: isProcessingSetups } = useAxiosForm<
        PaginatedData<Setup>
    >([]);
    const {
        get: getSetupsNeedingRevision,
        isProcessing: isProcessingRevisionSetups,
    } = useAxiosForm<PaginatedData<Setup>>([]);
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
            path: "",
            per_page: 15,
            to: 0,
            total: 0,
        },
    });
    const [setupsNeedingRevisionData, setSetupsNeedingRevisionData] = useState<
        PaginatedData<Setup>
    >({
        data: [],
        links: {},
        meta: {
            current_page: 1,
            from: 0,
            last_page: 1,
            links: [],
            path: "",
            per_page: 15,
            to: 0,
            total: 0,
        },
    });

    // Active view
    const [activeView, setActiveView] = useState<SetupView>("visible");

    // Revision view
    const [revisionPage, setRevisionPage] = useState(1);
    const hasSetupsNeedingRevision = setupsNeedingRevisionData.meta.total > 0;

    // Filters
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [locations, setLocations] = useState<Location[]>([]);

    // Filter states
    const [searchQuery, setSearchQuery] = useState("");
    const [filters, setFilters] = useState({
        page: page || 1,
        vehicle_id: vehicle_id || "",
        location_id: location_id || "",
        surface_condition: "",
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

        if (newFilters.vehicle_id) params["vehicle_id"] = newFilters.vehicle_id;
        if (newFilters.location_id)
            params["location_id"] = newFilters.location_id;
        if (newFilters.surface_condition) {
            params["surface_condition"] = newFilters.surface_condition;
        }
        if (newFilters.page) params["page"] = newFilters.page;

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
        if (filters.page) params["page"] = filters.page;
        if (filters.vehicle_id) params["vehicle_id"] = filters.vehicle_id;
        if (filters.location_id) params["location_id"] = filters.location_id;
        if (filters.surface_condition)
            params["surface_condition"] = filters.surface_condition;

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
            case "page":
                setFilters((prev) => ({ ...prev, page: parseInt(value) }));
                break;
            case "vehicle_id":
                setFilters((prev) => ({ ...prev, vehicle_id: value, page: 1 }));
                break;
            case "location_id":
                setFilters((prev) => ({
                    ...prev,
                    location_id: value,
                    page: 1,
                }));
                break;
            case "surface_condition":
                setFilters((prev) => ({ ...prev, surface_condition: value }));
                break;
            default:
                break;
        }
    };

    const clearFilters = () => {
        setFilters({
            page: 1,
            vehicle_id: "",
            location_id: "",
            surface_condition: "",
        });
        setSearchQuery("");
    };

    const hasActiveFilters =
        filters.vehicle_id ||
        filters.location_id ||
        filters.surface_condition ||
        searchQuery;

    /**
     * Handle pagination.
     * @param url The pagination URL.
     */
    const onPageChange = (url: string) => {
        const urlObj = new URL(url);
        const page = urlObj.searchParams.get("page");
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
        const page = urlObj.searchParams.get("page");

        if (!page) return;

        const nextPage = parseInt(page, 10);

        if (!Number.isNaN(nextPage)) {
            setRevisionPage(nextPage);
            fetchSetupsNeedingRevision(nextPage);
        }
    };

    return (
        <UserLayout>
            <Head title="My Setups" />

            {/* Header Section */}
            <div className="bg-surfaceContainer py-8 border-b border-surfaceContainerHigh">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h1 className="text-3xl font-bold text-onSurface mb-2">
                                My Setups
                            </h1>
                            <p className="text-onSurface/70">
                                Manage and view all your created setups
                            </p>
                        </div>
                        <Link
                            href={webSetupWizardRoutes.location()}
                            className="px-6 py-3 bg-primary text-surfaceContainer rounded-xl hover:bg-primary-600 transition-colors duration-200 flex items-center font-medium"
                        >
                            <FiPlus className="mr-2" /> Create New Setup
                        </Link>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="bg-surface py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Revision Warning */}
                    {hasSetupsNeedingRevision && (
                        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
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

                                    <p className="mt-2 text-sm font-medium text-amber-500">
                                        {setupsNeedingRevisionData.meta.total}{" "}
                                        setup
                                        {setupsNeedingRevisionData.meta
                                            .total !== 1
                                            ? "s"
                                            : ""}{" "}
                                        requiring revision
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Setup Collection Selector */}
                    <div
                        className="flex w-full p-1.5 mb-6 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer"
                        role="group"
                        aria-label="Setup collection"
                    >
                        <button
                            type="button"
                            onClick={() => setActiveView("visible")}
                            aria-pressed={activeView === "visible"}
                            className={`
                                flex-1 flex items-center justify-center gap-2
                                px-4 py-3 rounded-lg text-sm font-medium
                                transition-all duration-200
                                ${
                                    activeView === "visible"
                                        ? "bg-primary text-surfaceContainer shadow-sm"
                                        : "text-onSurface/70 hover:text-onSurface hover:bg-surfaceContainerHigh"
                                }
                            `}
                        >
                            <span>Visible setups</span>

                            <span
                                className={`
                                    px-2 py-0.5 rounded-full text-xs
                                    ${
                                        activeView === "visible"
                                            ? "bg-surfaceContainer/20"
                                            : "bg-surfaceContainerHigh"
                                    }
                                `}
                            >
                                {setupsData.meta.total}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveView("revision")}
                            aria-pressed={activeView === "revision"}
                            className={`
                                flex-1 flex items-center justify-center gap-2
                                px-4 py-3 rounded-lg text-sm font-medium
                                transition-all duration-200
                                ${
                                    activeView === "revision"
                                        ? "bg-primary text-surfaceContainer shadow-sm"
                                        : "text-onSurface/70 hover:text-onSurface hover:bg-surfaceContainerHigh"
                                }
                            `}
                        >
                            <span>Requiring revision</span>

                            <span
                                className={`
                                    px-2 py-0.5 rounded-full text-xs
                                    ${
                                        activeView === "revision"
                                            ? "bg-surfaceContainer/20"
                                            : hasSetupsNeedingRevision
                                              ? "bg-amber-500/10 text-amber-500"
                                              : "bg-surfaceContainerHigh"
                                    }
                                `}
                            >
                                {setupsNeedingRevisionData.meta.total}
                            </span>
                        </button>
                    </div>

                    {activeView === "visible" && (
                        <>
                            {/* Search and Filter Bar */}
                            <div className="bg-surfaceContainer rounded-xl p-4 mb-6 border border-surfaceContainerHigh">
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <div className="relative flex-1">
                                        <TextInput
                                            type="text"
                                            placeholder="Search your setups by vehicle or location..."
                                            value={searchQuery}
                                            onChange={(e) =>
                                                setSearchQuery(e.target.value)
                                            }
                                            icon={
                                                <FiSearch className="text-onSurface/50" />
                                            }
                                        />
                                    </div>
                                    <button
                                        onClick={() =>
                                            setIsFiltersOpen(!isFiltersOpen)
                                        }
                                        className="flex items-center px-4 py-3 bg-surface rounded-lg border border-surfaceContainerHigh hover:border-primary/30 transition-colors duration-200"
                                    >
                                        <FiFilter className="mr-2 text-onSurface/70" />
                                        Filters
                                        {hasActiveFilters && (
                                            <span className="ml-2 bg-primary text-surfaceContainer text-xs px-2 py-1 rounded-full">
                                                Active
                                            </span>
                                        )}
                                    </button>
                                </div>

                                {/* Advanced Filters Dropdown */}
                                {isFiltersOpen && (
                                    <div className="mt-4 p-4 bg-surface rounded-lg border border-surfaceContainerHigh">
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {/* Vehicle Filter */}
                                            <Field>
                                                <Label className="block text-sm font-medium text-onSurface/70 mb-2">
                                                    Vehicle
                                                </Label>
                                                <VehicleListbox
                                                    options={vehicles}
                                                    selectedOption={
                                                        vehicles.find(
                                                            (vehicle) =>
                                                                vehicle.id ===
                                                                filters.vehicle_id,
                                                        )!!
                                                    }
                                                    onChange={(vehicle) =>
                                                        onFilterChange(
                                                            "vehicle_id",
                                                            vehicle
                                                                ? vehicle.id
                                                                : "",
                                                        )
                                                    }
                                                />
                                            </Field>

                                            {/* Location Filter */}
                                            <Field>
                                                <Label className="block text-sm font-medium text-onSurface/70 mb-2">
                                                    Location
                                                </Label>
                                                <LocationListbox
                                                    options={locations}
                                                    selectedOption={
                                                        locations.find(
                                                            (location) =>
                                                                location.id ===
                                                                filters.location_id,
                                                        )!!
                                                    }
                                                    onChange={(location) =>
                                                        onFilterChange(
                                                            "location_id",
                                                            location
                                                                ? location.id
                                                                : "",
                                                        )
                                                    }
                                                />
                                            </Field>

                                            {/* Surface Condition Filter */}
                                            <Field>
                                                <Label className="block text-sm font-medium text-onSurface/70 mb-2">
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
                                                            "surface_condition",
                                                            option || "",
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
                                                    className="flex items-center px-4 py-2 text-onSurface/70 hover:text-onSurface transition-colors duration-200"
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
                                <div className="bg-surfaceContainer rounded-xl p-4 mb-6 border border-surfaceContainerHigh">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-onSurface/70">
                                            Active filters:
                                        </span>
                                        <button
                                            onClick={clearFilters}
                                            className="text-sm text-primary hover:text-primary-600 transition-colors duration-200"
                                        >
                                            Clear all
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {searchQuery && (
                                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                                                Search: {searchQuery}
                                                <button
                                                    onClick={() =>
                                                        setSearchQuery("")
                                                    }
                                                    className="ml-2 hover:text-primary-800"
                                                >
                                                    <FiX size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {filters.vehicle_id && (
                                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm">
                                                Vehicle:{" "}
                                                {
                                                    vehicles.find(
                                                        (v) =>
                                                            v.id ===
                                                            filters.vehicle_id,
                                                    )?.name
                                                }
                                                <button
                                                    onClick={() =>
                                                        onFilterChange(
                                                            "vehicle_id",
                                                            "",
                                                        )
                                                    }
                                                    className="ml-2 hover:text-secondary-800"
                                                >
                                                    <FiX size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {filters.location_id && (
                                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-tertiary/10 text-tertiary text-sm">
                                                Location:{" "}
                                                {
                                                    locations.find(
                                                        (l) =>
                                                            l.id ===
                                                            filters.location_id,
                                                    )?.name
                                                }
                                                <button
                                                    onClick={() =>
                                                        onFilterChange(
                                                            "location_id",
                                                            "",
                                                        )
                                                    }
                                                    className="ml-2 hover:text-tertiary-800"
                                                >
                                                    <FiX size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {filters.surface_condition && (
                                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm">
                                                Surface:{" "}
                                                {
                                                    SURFACE_CONDITIONS_MAP[
                                                        filters.surface_condition as keyof typeof SURFACE_CONDITIONS_MAP
                                                    ]?.text
                                                }
                                                <button
                                                    onClick={() =>
                                                        onFilterChange(
                                                            "surface_condition",
                                                            "",
                                                        )
                                                    }
                                                    className="ml-2 hover:text-secondary-800"
                                                >
                                                    <FiX size={14} />
                                                </button>
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Results Count */}
                            {!isProcessingSetups && (
                                <div className="mb-6">
                                    <p className="text-onSurface/70">
                                        Showing {setupsData.data.length} setup
                                        {setupsData.data.length !== 1
                                            ? "s"
                                            : ""}
                                        {hasActiveFilters && " (filtered)"}
                                        {setupsData.meta.total > 0 &&
                                            ` of ${setupsData.meta.total} total`}
                                    </p>
                                </div>
                            )}

                            {/* Setups Grid */}
                            {isInitialLoading || isProcessingSetups ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[...Array(6)].map((_, i) => (
                                        <SetupCardSkeleton key={i} />
                                    ))}
                                </div>
                            ) : setupsData.data.length === 0 ? (
                                <FilteredEmptyState
                                    entityName="setups"
                                    title={
                                        hasActiveFilters
                                            ? "No setups found"
                                            : "You haven't created any setups yet"
                                    }
                                    description={
                                        hasActiveFilters
                                            ? "Try adjusting your filters to find what you're looking for."
                                            : "Get started by creating your first setup"
                                    }
                                    icon={<BsWrenchAdjustable />}
                                    hasActiveFilters={hasActiveFilters}
                                    onClearFilters={clearFilters}
                                />
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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

                    {activeView === "revision" && (
                        <section>
                            {isProcessingRevisionSetups &&
                            setupsNeedingRevisionData.data.length === 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[...Array(3)].map((_, i) => (
                                        <SetupCardSkeleton key={i} />
                                    ))}
                                </div>
                            ) : setupsNeedingRevisionData.data.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <div className="p-4 mb-4 rounded-full bg-surfaceContainer text-onSurface/50">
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
                                    <div className="mb-6">
                                        <p className="text-onSurface/70">
                                            Showing{" "}
                                            {
                                                setupsNeedingRevisionData.data
                                                    .length
                                            }{" "}
                                            setup
                                            {setupsNeedingRevisionData.data
                                                .length !== 1
                                                ? "s"
                                                : ""}{" "}
                                            requiring revision
                                            {setupsNeedingRevisionData.meta
                                                .total > 0 &&
                                                ` of ${setupsNeedingRevisionData.meta.total} total`}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {setupsNeedingRevisionData.data.map(
                                            (setup) => (
                                                <SetupCard
                                                    key={setup.id}
                                                    setup={setup}
                                                    primaryAction={{
                                                        label: "Revise Setup",
                                                        href: webSetupRevisionRoutes.configuration.url(setup.id),
                                                        tone: "warning",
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
