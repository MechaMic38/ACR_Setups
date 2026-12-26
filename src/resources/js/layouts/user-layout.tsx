import { PropsWithChildren, useState } from 'react';

import * as webMainRoutes from '@/routes';
import { Link, usePage } from '@inertiajs/react';
import { BsWrenchAdjustable } from 'react-icons/bs';
import {
    FiChevronDown,
    FiHome,
    FiInfo,
    FiLogIn,
    FiMapPin,
    FiMenu,
    FiSettings,
    FiUser,
    FiUserPlus,
    FiX,
} from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';

import * as webLocationRoutes from '@/routes/locations';
import * as webProfileSetupRoutes from '@/routes/profile/setups';
import * as webSettingsProfileRoutes from '@/routes/settings/profile';
import * as webVehicleRoutes from '@/routes/vehicles';

import ApplicationLogo from '@/components/application-logo';
import Dropdown from '@/components/dropdown';
import NavLink from '@/components/nav-link';
import UserFooter from '@/components/user-footer';

interface UserLayoutProps extends PropsWithChildren {
    contentClassName?: string;
    disableFooter?: boolean;
}

export default function UserLayout({
    children,
    contentClassName = 'mx-auto max-w-7xl p-4 sm:p-6 lg:p-8',
    disableFooter = false,
}: UserLayoutProps) {
    const { url, props } = usePage();
    const user = props.auth.user;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
            name: 'Home',
            href: webMainRoutes.home(),
            icon: FiHome,
            current: isCurrentRoute(webMainRoutes.home.url()),
        },
        {
            name: 'Vehicles',
            href: webVehicleRoutes.index(),
            icon: LiaCarSideSolid,
            current: isCurrentRoute(webVehicleRoutes.index.url(), true),
        },
        {
            name: 'Locations',
            href: webLocationRoutes.index(),
            icon: FiMapPin,
            current: isCurrentRoute(webLocationRoutes.index.url(), true),
        },
    ];

    return (
        <div className="flex min-h-screen flex-col bg-surface">
            {/* Mobile sidebar overlay */}
            {mobileMenuOpen && (
                <div
                    className="bg-opacity-50 fixed inset-0 z-40 bg-black lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Navigation Bar */}
            <nav className="border-b border-surfaceContainerHigh bg-surfaceContainer">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between">
                        <div className="flex items-center">
                            {/* Mobile menu button */}
                            <div className="mr-2 flex items-center lg:hidden">
                                <button
                                    type="button"
                                    className="inline-flex items-center justify-center rounded-xl p-2 text-onSurface transition-colors duration-200 hover:bg-surfaceContainerHigh focus:outline-none"
                                    onClick={() =>
                                        setMobileMenuOpen(!mobileMenuOpen)
                                    }
                                >
                                    <span className="sr-only">
                                        Open main menu
                                    </span>
                                    {mobileMenuOpen ? (
                                        <FiX
                                            className="h-6 w-6"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <FiMenu
                                            className="h-6 w-6"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            </div>

                            {/* Logo */}
                            <div className="flex shrink-0 items-center">
                                <Link href="/">
                                    <ApplicationLogo className="block h-9 w-auto fill-current text-onSurface" />
                                </Link>
                            </div>

                            {/* Desktop Navigation Links */}
                            <div className="hidden space-x-2 sm:ml-10 lg:flex">
                                {navigation.map((item) => (
                                    <NavLink
                                        key={item.name}
                                        href={item.href}
                                        active={item.current}
                                        className="group flex items-center rounded-xl px-4 py-2 text-sm font-medium text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh hover:shadow-sm"
                                    >
                                        <item.icon className="mr-1 h-4 w-4" />
                                        {item.name}
                                    </NavLink>
                                ))}
                            </div>
                        </div>

                        {/* User/Auth Section */}
                        <div className="hidden sm:ml-6 sm:flex sm:items-center">
                            {user ? (
                                <div className="relative">
                                    <button
                                        onClick={() =>
                                            setIsUserDropdownOpen(
                                                !isUserDropdownOpen,
                                            )
                                        }
                                        className="flex items-center rounded-xl px-3 py-2 text-left text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh"
                                    >
                                        <div className="shrink-0">
                                            <img
                                                className="h-8 w-8 rounded-full border-2 border-surfaceContainerHigh"
                                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                    user.username,
                                                )}&background=CFBDFE&color=211F24`}
                                                alt=""
                                            />
                                        </div>
                                        <div className="ml-2 hidden md:block">
                                            <p className="truncate text-sm font-medium">
                                                {user.username}
                                            </p>
                                        </div>
                                        <FiChevronDown
                                            className={`ml-1 h-4 w-4 text-onSurface/50 transition-transform duration-200 ${
                                                isUserDropdownOpen
                                                    ? 'rotate-180 transform'
                                                    : ''
                                            }`}
                                        />
                                    </button>

                                    {/* User Dropdown */}
                                    {isUserDropdownOpen && (
                                        <div className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer shadow-2xl">
                                            <div className="p-2">
                                                <Dropdown.Link
                                                    href={webProfileSetupRoutes.index()}
                                                    className="flex items-center rounded-lg px-3 py-2 text-sm text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh"
                                                >
                                                    <BsWrenchAdjustable className="mr-2 h-4 w-4" />
                                                    My Setups
                                                </Dropdown.Link>
                                                <Dropdown.Link
                                                    href={webSettingsProfileRoutes.edit()}
                                                    className="flex items-center rounded-lg px-3 py-2 text-sm text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh"
                                                >
                                                    <FiUser className="mr-2 h-4 w-4" />
                                                    Profile Settings
                                                </Dropdown.Link>
                                                <Dropdown.Link
                                                    href={webMainRoutes.logout()}
                                                    method="post"
                                                    as="button"
                                                    className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm text-error transition-all duration-200 hover:bg-surfaceContainerHigh"
                                                >
                                                    <FiLogIn className="mr-2 h-4 w-4" />
                                                    Log Out
                                                </Dropdown.Link>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="flex space-x-2">
                                    <Link
                                        href={webMainRoutes.login()}
                                        className="inline-flex items-center rounded-xl px-4 py-2 text-sm font-medium text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh"
                                    >
                                        <FiLogIn className="mr-1 h-4 w-4" />{' '}
                                        Login
                                    </Link>
                                    <Link
                                        href={webMainRoutes.register()}
                                        className="inline-flex items-center rounded-xl border border-primary px-4 py-2 text-sm font-medium text-primary transition-all duration-200 hover:bg-primary/10"
                                    >
                                        <FiUserPlus className="mr-1 h-4 w-4" />{' '}
                                        Register
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile sidebar menu */}
            <div
                className={`fixed inset-y-0 left-0 z-50 w-64 transform shadow-2xl transition-all duration-300 ease-in-out lg:hidden ${
                    mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                } border-r border-surfaceContainerHigh bg-surfaceContainer`}
            >
                <div className="flex h-full flex-col">
                    {/* Logo section */}
                    <div className="flex h-16 shrink-0 items-center border-b border-surfaceContainerHigh px-6">
                        <Link href="/" className="flex items-center">
                            <ApplicationLogo className="h-8 w-auto" />
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto px-3 py-6">
                        <div className="space-y-2">
                            {navigation.map((item) => (
                                <NavLink
                                    key={item.name}
                                    href={item.href}
                                    active={item.current}
                                    className="group flex w-full items-center rounded-xl px-4 py-3 text-sm font-medium text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh hover:shadow-sm"
                                    onClick={() => setMobileMenuOpen(false)}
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

                    {/* Auth section for mobile */}
                    <div className="border-t border-surfaceContainerHigh p-4">
                        {user ? (
                            <div className="space-y-3">
                                <div className="flex items-center">
                                    <div className="shrink-0">
                                        <img
                                            className="h-10 w-10 rounded-full border-2 border-surfaceContainerHigh"
                                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                user.username,
                                            )}&background=CFBDFE&color=211F24`}
                                            alt=""
                                        />
                                    </div>
                                    <div className="ml-3">
                                        <p className="text-sm font-semibold text-onSurface">
                                            {user.username}
                                        </p>
                                        <p className="text-xs text-onSurface/70">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Link
                                        href={webProfileSetupRoutes.index()}
                                        className="flex w-full items-center rounded-xl px-4 py-2 text-sm text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        <BsWrenchAdjustable className="mr-2 h-4 w-4" />
                                        My Setups
                                    </Link>
                                    <Link
                                        href={webSettingsProfileRoutes.edit()}
                                        className="flex w-full items-center rounded-xl px-4 py-2 text-sm text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        <FiUser className="mr-2 h-4 w-4" />
                                        Profile Settings
                                    </Link>
                                    <Link
                                        href={webMainRoutes.logout()}
                                        method="post"
                                        as="button"
                                        className="flex w-full items-center rounded-xl px-4 py-2 text-left text-sm text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        <FiLogIn className="mr-2 h-4 w-4" />
                                        Log Out
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Link
                                    href={webMainRoutes.login()}
                                    className="flex w-full items-center justify-center rounded-xl px-4 py-2 text-sm text-onSurface transition-all duration-200 hover:bg-surfaceContainerHigh"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    <FiLogIn className="mr-2 h-4 w-4" />
                                    Login
                                </Link>
                                <Link
                                    href={webMainRoutes.register()}
                                    className="flex w-full items-center justify-center rounded-xl bg-primaryContainer px-4 py-2 text-sm text-onPrimaryContainer transition-all duration-200 hover:bg-primaryContainer/80"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    <FiUserPlus className="mr-2 h-4 w-4" />
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Page Content */}
            <main className={`flex-1 ${contentClassName}`}>{children}</main>

            {!disableFooter && <UserFooter />}
        </div>
    );
}
