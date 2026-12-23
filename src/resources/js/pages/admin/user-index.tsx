import { useEffect, useRef, useState } from 'react';

import { Field, Input, Label } from '@headlessui/react';
import { Head, router } from '@inertiajs/react';
import {
    FiFilter,
    FiPlus,
    FiRefreshCw,
    FiSearch,
    FiShield,
    FiUser,
    FiUsers,
    FiX,
} from 'react-icons/fi';

import { PaginatedData, User } from '@/types';

import { USER_ROLES_MAP } from '@/constants';

import * as webAdminUserRoutes from '@/routes/admin/users';

import * as apiUserRoutes from '@/routes/api/users';

import useAxiosForm from '@/hooks/use-axios-form';

import AdminLayout from '@/layouts/admin-layout';

import FilteredEmptyState from '@/components/filtered-empty-state';
import TextInput from '@/components/form/text-input';
import UserRoleListbox from '@/components/form/user-role-list-box';
import UserCreateModal from '@/components/modals/user/user-create-modal';
import UserDeleteModal from '@/components/modals/user/user-delete-modal';
import UserEditModal from '@/components/modals/user/user-edit-modal';
import UserShowModal from '@/components/modals/user/user-show-modal';
import Pagination from '@/components/pagination';
import UserRow from '@/components/rows/user-row';
import UserRowSkeleton from '@/components/skeletons/user-row-skeleton';

interface UserIndexProps {
    page?: number;
    role?: string;
}

const UserIndex = ({ page, role }: UserIndexProps) => {
    const { get, isProcessing } = useAxiosForm<PaginatedData<User>>([]);
    const [usersData, setUsersData] = useState<PaginatedData<User>>({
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

    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isShowOpen, setIsShowOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const isInitialMount = useRef(true);

    // Filter states - initialize from URL parameters
    const [filters, setFilters] = useState({
        page: page || 1,
        username: '',
        email: '',
        role: role || '',
    });

    // Initial data fetch
    useEffect(() => {
        fetchUsers();
    }, []);

    // Apply filters when they change
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timeoutId = setTimeout(() => {
            fetchUsers();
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

        if (newFilters.role) params['role'] = newFilters.role;
        if (newFilters.page) params['page'] = newFilters.page;

        router.get(webAdminUserRoutes.index.url(), params, {
            preserveState: true,
            replace: true,
        });
    };

    /**
     * Fetch users from the API with current filters.
     * @param url The API endpoint URL (optional).
     */
    const fetchUsers = async (url?: string) => {
        const params = new URLSearchParams();

        // Add current filters to the request
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.username) params.append('username', filters.username);
        if (filters.email) params.append('email', filters.email);
        if (filters.role) params.append('role', filters.role);

        // Add pagination parameters if it's a new URL
        if (url) {
            const urlObj = new URL(url);
            urlObj.searchParams.forEach((value, key) => {
                params.append(key, value);
            });
        }

        const finalUrl = url
            ? `${url.split('?')[0]}?${params.toString()}`
            : `${apiUserRoutes.index.url()}?${params.toString()}`;

        get(finalUrl, {
            onSuccess: (response) => {
                setUsersData(response.data);
                setIsInitialLoading(false);
            },
            onError: (error) => {
                console.error('Error fetching users:', error);
            },
        });
    };

    /**
     * Open the create user modal.
     */
    const onCreateUser = () => {
        setSelectedUser(null);
        setIsCreateOpen(true);
    };

    /**
     * Open the show user modal.
     * @param user The user to show.
     */
    const onShowUser = (user: User) => {
        setSelectedUser(user);
        setIsShowOpen(true);
    };

    /**
     * Open the edit user modal.
     * @param user The user to edit.
     */
    const onEditUser = (user: User) => {
        setSelectedUser(user);
        setIsEditOpen(true);
    };

    /**
     * Open the delete user modal.
     * @param user The user to delete.
     */
    const onDeleteUser = (user: User) => {
        setSelectedUser(user);
        setIsDeleteOpen(true);
    };

    /**
     * Handle filter changes.
     * @param key The filter key.
     * @param value The filter value.
     */
    const onFilterChange = (key: string, value: string) => {
        switch (key) {
            case 'username':
                setFilters((prev) => ({ ...prev, username: value }));
                break;
            case 'email':
                setFilters((prev) => ({ ...prev, email: value }));
                break;
            case 'role':
                setFilters((prev) => ({ ...prev, role: value }));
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
            username: '',
            email: '',
            role: '',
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

    const hasActiveFilters = filters.username || filters.email || filters.role;

    return (
        <AdminLayout>
            <Head title="Users" />

            <div className="py-6">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header Section */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-onSurface">
                                User Management
                            </h1>
                            <p className="mt-1 text-onSurface/70">
                                Manage user accounts and permissions
                            </p>
                        </div>
                        <button
                            onClick={onCreateUser}
                            className="hover:bg-primary-600 flex transform items-center rounded-xl bg-primary px-6 py-3 font-medium text-surfaceContainer shadow-lg transition-colors duration-200 hover:scale-105 hover:shadow-xl"
                        >
                            <FiPlus className="mr-2" /> Create User
                        </button>
                    </div>

                    {/* Search and Filter Bar */}
                    <div className="mb-6 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-4">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <div className="relative flex-1">
                                <TextInput
                                    type="text"
                                    name="search"
                                    placeholder="Search users by name..."
                                    value={filters.username}
                                    onChange={(e) =>
                                        onFilterChange(
                                            'username',
                                            e.target.value,
                                        )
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
                                onClick={() => fetchUsers()}
                                className="flex items-center rounded-lg border border-surfaceContainerHigh bg-surface px-4 py-3 transition-colors duration-200 hover:border-primary/30"
                            >
                                <FiRefreshCw className="text-onSurface/70" />
                            </button>
                        </div>

                        {/* Advanced Filters Dropdown */}
                        {isFiltersOpen && (
                            <div className="mt-4 rounded-lg border border-surfaceContainerHigh bg-surface p-4">
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    {/* Email Filter */}
                                    <Field>
                                        <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                            Email
                                        </Label>
                                        <Input
                                            type="text"
                                            placeholder="Search by email..."
                                            value={filters.email}
                                            onChange={(e) =>
                                                onFilterChange(
                                                    'email',
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-lg border border-surfaceContainerHigh bg-surfaceContainer px-4 py-2 text-onSurface focus:border-primary focus:ring-1 focus:ring-primary"
                                        />
                                    </Field>

                                    {/* Role Filter */}
                                    <Field>
                                        <Label className="mb-2 block text-sm font-medium text-onSurface/70">
                                            Role
                                        </Label>
                                        <UserRoleListbox
                                            options={Object.keys(
                                                USER_ROLES_MAP,
                                            )}
                                            selectedOption={filters.role}
                                            onChange={(value) =>
                                                onFilterChange(
                                                    'role',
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
                                {filters.username && (
                                    <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                                        Username: {filters.username}
                                        <button
                                            onClick={() =>
                                                onFilterChange('username', '')
                                            }
                                            className="hover:text-primary-800 ml-2"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </span>
                                )}
                                {filters.email && (
                                    <span className="inline-flex items-center rounded-full bg-secondary/10 px-3 py-1 text-sm text-secondary">
                                        Email: {filters.email}
                                        <button
                                            onClick={() =>
                                                onFilterChange('email', '')
                                            }
                                            className="hover:text-secondary-800 ml-2"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </span>
                                )}
                                {filters.role && (
                                    <span className="inline-flex items-center rounded-full bg-tertiary/10 px-3 py-1 text-sm text-tertiary">
                                        Role:{' '}
                                        {
                                            USER_ROLES_MAP[
                                                filters.role as keyof typeof USER_ROLES_MAP
                                            ].text
                                        }
                                        <button
                                            onClick={() =>
                                                onFilterChange('role', '')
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
                                    <FiUsers className="text-xl text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm text-onSurface/70">
                                        Total Users
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {usersData.meta.total}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-secondary/10 p-3">
                                    <FiUser className="text-xl text-secondary" />
                                </div>
                                <div>
                                    <p className="text-sm text-onSurface/70">
                                        Regular Users
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {
                                            usersData.data.filter(
                                                (u) => u.role === 'user',
                                            ).length
                                        }
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <div className="flex items-center">
                                <div className="mr-4 rounded-lg bg-tertiary/10 p-3">
                                    <FiShield className="text-xl text-tertiary" />
                                </div>
                                <div>
                                    <p className="text-sm text-onSurface/70">
                                        Administrators
                                    </p>
                                    <p className="text-2xl font-bold text-onSurface">
                                        {
                                            usersData.data.filter(
                                                (u) => u.role === 'admin',
                                            ).length
                                        }
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Users Grid */}
                    <div className="space-y-4">
                        {isInitialLoading || isProcessing ? (
                            Array.from({ length: 6 }).map((_, i) => (
                                <UserRowSkeleton key={i} />
                            ))
                        ) : usersData.data.length === 0 ? (
                            <FilteredEmptyState
                                entityName="users"
                                icon={<FiUsers />}
                                hasActiveFilters={hasActiveFilters}
                                onClearFilters={clearFilters}
                                onCreate={onCreateUser}
                            />
                        ) : (
                            usersData.data.map((user) => (
                                <UserRow
                                    key={user.id}
                                    user={user}
                                    onShowUser={onShowUser}
                                    onEditUser={onEditUser}
                                    onDeleteUser={onDeleteUser}
                                />
                            ))
                        )}
                    </div>

                    {/* Pagination */}
                    {usersData.meta && usersData.meta.total > 0 && (
                        <Pagination
                            meta={usersData.meta}
                            links={usersData.links}
                            onPageChange={onPageChange}
                        />
                    )}

                    {/* Modals */}
                    <UserCreateModal
                        isOpen={isCreateOpen}
                        onClose={() => setIsCreateOpen(false)}
                        onSuccess={() => {
                            setIsCreateOpen(false);
                            fetchUsers();
                        }}
                    />
                    <UserEditModal
                        isOpen={isEditOpen}
                        user={selectedUser}
                        onClose={() => setIsEditOpen(false)}
                        onSuccess={() => {
                            setIsEditOpen(false);
                            fetchUsers();
                        }}
                    />
                    <UserShowModal
                        isOpen={isShowOpen}
                        user={selectedUser}
                        onClose={() => setIsShowOpen(false)}
                    />
                    <UserDeleteModal
                        isOpen={isDeleteOpen}
                        user={selectedUser}
                        onClose={() => setIsDeleteOpen(false)}
                        onSuccess={() => {
                            setIsDeleteOpen(false);
                            fetchUsers();
                        }}
                    />
                </div>
            </div>
        </AdminLayout>
    );
};

export default UserIndex;
