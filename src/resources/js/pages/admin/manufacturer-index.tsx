import { useEffect, useRef, useState } from 'react';

import { Head, router } from '@inertiajs/react';
import { BsTools } from 'react-icons/bs';
import {
    FiGlobe,
    FiPackage,
    FiPlus,
    FiRefreshCw,
    FiSearch,
    FiX,
} from 'react-icons/fi';

import { Manufacturer, PaginatedData } from '@/types';

import * as webAdminManufacturerRoutes from '@/routes/admin/manufacturers';

import * as apiManufacturerRoutes from '@/routes/api/manufacturers';

import useAxiosForm from '@/hooks/use-axios-form';

import AdminLayout from '@/layouts/admin-layout';

import FilteredEmptyState from '@/components/filtered-empty-state';
import TextInput from '@/components/form/text-input';
import ManufacturerShowModal from '@/components/modals/manufacturer/manufacturer-show-modal';
import Pagination from '@/components/pagination';
import ManufacturerRow from '@/components/rows/manufacturer-row';
import ManufacturerRowSkeleton from '@/components/skeletons/manufacturer-row-skeleton';
import Button from '@/components/ui/button';

interface ManufacturerIndexProps {
    page?: number;
}

const ManufacturerIndex = ({ page }: ManufacturerIndexProps) => {
    const { get, isProcessing } = useAxiosForm<PaginatedData<Manufacturer>>([]);
    const [manufacturersData, setManufacturersData] = useState<
        PaginatedData<Manufacturer>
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

    const [selectedManufacturer, setSelectedManufacturer] =
        useState<Manufacturer | null>(null);
    const [isShowOpen, setIsShowOpen] = useState(false);

    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const isInitialMount = useRef(true);

    // Filter state - initialize from URL parameters
    const [filters, setFilters] = useState({
        page: page || 1,
        name: '',
    });

    // Initial data fetch
    useEffect(() => {
        fetchManufacturers();
    }, []);

    // Apply filters when they change
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timeoutId = setTimeout(() => {
            fetchManufacturers();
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
        if (newFilters.page) params['page'] = newFilters.page;

        router.get(webAdminManufacturerRoutes.index.url(), params, {
            preserveState: true,
            replace: true,
        });
    };

    /**
     * Fetch manufacturers from the API.
     * @param url The API endpoint URL.
     */
    const fetchManufacturers = async (url?: string) => {
        const params = new URLSearchParams();

        // Add current filters to the request
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.name) params.append('name', filters.name);

        // Add pagination parameters if it's a new URL
        if (url) {
            const urlObj = new URL(url);
            urlObj.searchParams.forEach((value, key) => {
                params.append(key, value);
            });
        }

        const finalUrl = url
            ? `${url.split('?')[0]}?${params.toString()}`
            : `${apiManufacturerRoutes.index.url()}?${params.toString()}`;

        get(finalUrl, {
            onSuccess: (response) => {
                setManufacturersData(response.data);
                setIsInitialLoading(false);
            },
            onError: (error) => {
                console.error('Error fetching manufacturers:', error);
            },
        });
    };

    /**
     * Open the show manufacturer modal.
     * @param manufacturer The manufacturer to show.
     */
    const onShowManufacturer = (manufacturer: Manufacturer) => {
        setSelectedManufacturer(manufacturer);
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

    const hasActiveFilters = filters.name;

    return (
        <AdminLayout>
            <Head title="Manufacturers" />

            <div className="py-6">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header Section */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-onSurface">
                                Manufacturer Management
                            </h1>
                            <p className="mt-1 text-onSurface/70">
                                Manage all vehicle manufacturers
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
                                    placeholder="Search manufacturers by name..."
                                    value={filters.name}
                                    onChange={(e) =>
                                        onFilterChange('name', e.target.value)
                                    }
                                    icon={
                                        <FiSearch className="text-onSurface/50" />
                                    }
                                />
                            </div>
                            <Button
                                onClick={() => fetchManufacturers()}
                                variant="secondary"
                                appearance="surfaceUnlit"
                                size="md"
                            >
                                <FiRefreshCw className="text-onSurface/70" />
                            </Button>
                        </div>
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
                            </div>
                        </div>
                    )}

                    {/* Stats Cards */}
                    <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-primary/10 p-3">
                                    <BsTools className="text-xl text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm text-onSurface/70">
                                        Total Manufacturers
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {manufacturersData.meta.total}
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
                                        Active Manufacturers
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {manufacturersData.data.length}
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
                                        {manufacturersData.meta.per_page}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Manufacturers Grid */}
                    <div className="space-y-4">
                        {isInitialLoading || isProcessing ? (
                            Array.from({ length: 6 }).map((_, i) => (
                                <ManufacturerRowSkeleton key={i} />
                            ))
                        ) : manufacturersData.data.length === 0 ? (
                            <FilteredEmptyState
                                entityName="manufacturers"
                                icon={<BsTools />}
                                hasActiveFilters={hasActiveFilters}
                                onClearFilters={clearFilters}
                            />
                        ) : (
                            manufacturersData.data.map((manufacturer) => (
                                <ManufacturerRow
                                    key={manufacturer.id}
                                    manufacturer={manufacturer}
                                    onShowManufacturer={onShowManufacturer}
                                />
                            ))
                        )}
                    </div>

                    {/* Pagination */}
                    {manufacturersData.meta &&
                        manufacturersData.meta.total > 0 && (
                            <Pagination
                                meta={manufacturersData.meta}
                                links={manufacturersData.links}
                                onPageChange={onPageChange}
                            />
                        )}

                    {/* Modals */}
                    <ManufacturerShowModal
                        isOpen={isShowOpen}
                        manufacturer={selectedManufacturer}
                        onClose={() => setIsShowOpen(false)}
                    />
                </div>
            </div>
        </AdminLayout>
    );
};

export default ManufacturerIndex;
