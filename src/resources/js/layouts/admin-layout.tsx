import { PropsWithChildren, useState } from 'react';

import * as webMainRoutes from '@/routes';
import { Link, usePage } from '@inertiajs/react';
import { BsTools } from 'react-icons/bs';
import {
    FiChevronDown,
    FiDatabase,
    FiLogOut,
    FiMapPin,
    FiMenu,
    FiSettings,
    FiTag,
    FiUsers,
    FiX,
} from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';
import { MdOutlineDashboard } from 'react-icons/md';

import * as webAdminMainRoutes from '@/routes/admin';
import * as webAdminCategoryRoutes from '@/routes/admin/categories';
import * as webAdminGameVersionRoutes from '@/routes/admin/game-versions';
import * as webAdminLocationRoutes from '@/routes/admin/locations';
import * as webAdminManufacturerRoutes from '@/routes/admin/manufacturers';
import * as webAdminUserRoutes from '@/routes/admin/users';
import * as webAdminVehicleRoutes from '@/routes/admin/vehicles';
import * as webSettingsProfileRoutes from '@/routes/settings/profile';

import ApplicationLogo from '@/components/application-logo';
import Dropdown from '@/components/dropdown';
import NavLink from '@/components/nav-link';

export default function AdminLayout({ children }: PropsWithChildren) {
    const { url, props } = usePage();
    const user = props.auth.user;
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

    // Strip query parameters (e.g. "/vehicles?page=2" -> "/vehicles")
    const currentPath = url.split('?')[0];

    const isCurrentRoute = (targetUrl: string, wildcard = false) => {
        if (wildcard) {
            return (
                currentPath === targetUrl ||
                currentPath.startsWith(`${targetUrl}/`)
            );
        }
        return currentPath === targetUrl;
    };

    const navigation = [
        {
            name: 'Dashboard',
            href: webAdminMainRoutes.dashboard(),
            icon: MdOutlineDashboard,
            current: isCurrentRoute(webAdminMainRoutes.dashboard.url()),
        },
        {
            name: 'Vehicles',
            href: webAdminVehicleRoutes.index(),
            icon: LiaCarSideSolid,
            current: isCurrentRoute(webAdminVehicleRoutes.index.url(), true),
        },
        {
            name: 'Categories',
            href: webAdminCategoryRoutes.index(),
            icon: FiTag,
            current: isCurrentRoute(webAdminCategoryRoutes.index.url(), true),
        },
        {
            name: 'Locations',
            href: webAdminLocationRoutes.index(),
            icon: FiMapPin,
            current: isCurrentRoute(webAdminLocationRoutes.index.url(), true),
        },
        {
            name: 'Manufacturers',
            href: webAdminManufacturerRoutes.index(),
            icon: BsTools,
            current: isCurrentRoute(
                webAdminManufacturerRoutes.index.url(),
                true,
            ),
        },
        {
            name: 'Users',
            href: webAdminUserRoutes.index(),
            icon: FiUsers,
            current: isCurrentRoute(webAdminUserRoutes.index.url(), true),
        },
        {
            name: 'Game Versions',
            href: webAdminGameVersionRoutes.index(),
            icon: FiDatabase,
            current: isCurrentRoute(
                webAdminGameVersionRoutes.index.url(),
                true,
            ),
        },
    ];

    return (
        <div className="flex h-screen bg-surface">
            {/* Mobile sidebar overlay */}
            {mobileSidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                    onClick={() => setMobileSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div
                className={`fixed inset-y-0 left-0 z-50 w-64 transform overflow-hidden shadow-2xl transition-all duration-300 ease-in-out lg:translate-x-0 ${
                    mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } border-r border-surfaceContainerHigh bg-surfaceContainer lg:relative`}
            >
                {/* Light effect - bottom left  */}
                <div className="absolute bottom-0 left-0 h-72 w-72 -translate-x-1/2 translate-y-1/2 transform rounded-full bg-tertiaryContainer/70 blur-[100px]"></div>

                <div className="flex h-full flex-col">
                    {/* Logo */}
                    <div className="flex h-20 shrink-0 items-center justify-center border-b border-surfaceContainerHigh px-6">
                        <Link
                            href={webAdminMainRoutes.dashboard()}
                            className="flex items-center"
                        >
                            <ApplicationLogo className="h-8 w-auto" />
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto px-3 py-6">
                        <div className="space-y-2">
                            <div className="mb-4 px-3">
                                <p className="text-xs font-semibold tracking-wider text-onSurface/50 uppercase">
                                    Navigation
                                </p>
                            </div>
                            {navigation.map((item) => (
                                <NavLink
                                    key={item.name}
                                    href={item.href}
                                    active={item.current}
                                    glow={item.current}
                                    className="group flex w-full items-center rounded-xl px-4 py-3 text-sm font-medium text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh hover:shadow-sm"
                                >
                                    <div
                                        className={`mr-3 rounded-lg p-2 transition-colors duration-200 ${
                                            item.current
                                                ? 'bg-primary/20 text-primary'
                                                : 'bg-surfaceContainerHigh text-onSurface/70 group-hover:bg-primary/10 group-hover:text-primary'
                                        }`}
                                    >
                                        <item.icon className="h-5 w-5" />
                                    </div>
                                    <span className="truncate font-medium">
                                        {item.name}
                                    </span>
                                    {item.current && (
                                        <div className="ml-auto h-2 w-2 rounded-full bg-primary" />
                                    )}
                                </NavLink>
                            ))}
                        </div>
                    </nav>

                    {/* User section */}
                    <div className="border-t border-surfaceContainerHigh p-4">
                        <div className="relative">
                            <button
                                onClick={() =>
                                    setIsUserDropdownOpen(!isUserDropdownOpen)
                                }
                                className="flex w-full items-center rounded-xl p-3 text-left transition-all duration-200 hover:bg-surfaceContainerHigh"
                            >
                                <div className="shrink-0">
                                    <img
                                        className="h-10 w-10 rounded-full border-2 border-surfaceContainerHigh"
                                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                                            user.username,
                                        )}&background=CFBDFE&color=211F24`}
                                        alt=""
                                    />
                                </div>
                                <div className="ml-3 min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-onSurface">
                                        {user.username}
                                    </p>
                                    <p className="truncate text-xs text-onSurface/70">
                                        {user.email}
                                    </p>
                                </div>
                                <FiChevronDown
                                    className={`ml-2 h-4 w-4 text-onSurface/50 transition-transform duration-200 ${
                                        isUserDropdownOpen
                                            ? 'rotate-180 transform'
                                            : ''
                                    }`}
                                />
                            </button>

                            {/* User Dropdown */}
                            {isUserDropdownOpen && (
                                <div className="absolute right-0 bottom-full left-0 z-50 mb-2 overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer shadow-2xl">
                                    <div className="p-2">
                                        <Dropdown.Link
                                            href={webSettingsProfileRoutes.edit()}
                                            className="flex items-center rounded-lg px-3 py-2 text-sm text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh"
                                        >
                                            <FiSettings className="mr-2 h-4 w-4 text-onSurface/70" />
                                            Settings
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            href={webMainRoutes.logout()}
                                            method="post"
                                            as="button"
                                            className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm text-error transition-all duration-200 hover:bg-surfaceContainerHigh"
                                        >
                                            <FiLogOut className="mr-2 h-4 w-4" />
                                            Sign Out
                                        </Dropdown.Link>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main content */}
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Mobile header */}
                <div className="lg:hidden">
                    <div className="flex items-center justify-between border-b border-surfaceContainerHigh bg-surfaceContainer px-4 py-4">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-xl p-2 text-onSurface transition-colors duration-200 hover:bg-surfaceContainerHigh focus:outline-none"
                            onClick={() =>
                                setMobileSidebarOpen(!mobileSidebarOpen)
                            }
                        >
                            <span className="sr-only">Open sidebar</span>
                            {mobileSidebarOpen ? (
                                <FiX className="h-6 w-6" aria-hidden="true" />
                            ) : (
                                <FiMenu
                                    className="h-6 w-6"
                                    aria-hidden="true"
                                />
                            )}
                        </button>
                        <div className="shrink-0">
                            <ApplicationLogo className="h-7 w-auto" />
                        </div>
                        <div className="w-10">
                            <img
                                className="h-8 w-8 rounded-full border-2 border-surfaceContainerHigh"
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    user.username,
                                )}&background=CFBDFE&color=211F24`}
                                alt=""
                            />
                        </div>
                    </div>
                </div>

                {/* Content area */}
                <div className="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
                    {/* Light effect - top right  */}
                    <div className="absolute top-0 right-0 h-[700px] w-[700px] translate-x-1/2 -translate-y-1/2 transform">
                        <div className="absolute inset-0 rounded-full bg-linear-to-br from-primary/40 via-secondary/25 to-transparent opacity-60 blur-[120px]"></div>
                        <div className="absolute inset-0 scale-110 rounded-full bg-linear-to-br from-tertiary/20 to-transparent opacity-40 blur-[80px]"></div>
                    </div>

                    <main className="z-10 flex-1 p-4 text-onSurface sm:p-6 lg:p-8">
                        <div className="mx-auto max-w-7xl">{children}</div>
                    </main>
                </div>
            </div>
        </div>
    );
}
