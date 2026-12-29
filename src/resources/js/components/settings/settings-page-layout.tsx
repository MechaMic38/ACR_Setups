import type { ReactNode } from 'react';

import { Head, Link, usePage } from '@inertiajs/react';

import type { PageProps } from '@/types';

import * as webSettingsAccountRoutes from '@/routes/settings/account';
import * as webSettingsProfileRoutes from '@/routes/settings/profile';
import * as webSettingsSecurityRoutes from '@/routes/settings/security';

import AdminLayout from '@/layouts/admin-layout';
import UserLayout from '@/layouts/user-layout';

type SettingsTab = 'profile' | 'security' | 'account';

interface SettingsPageLayoutProps {
    activeTab: SettingsTab;
    title: string;
    description: string;
    children: ReactNode;
}

const tabs: { id: SettingsTab; label: string; href: string }[] = [
    {
        id: 'profile',
        label: 'Profile',
        href: webSettingsProfileRoutes.edit.url(),
    },
    {
        id: 'security',
        label: 'Security',
        href: webSettingsSecurityRoutes.edit.url(),
    },
    {
        id: 'account',
        label: 'Account',
        href: webSettingsAccountRoutes.edit.url(),
    },
];

export default function SettingsPageLayout({
    activeTab,
    title,
    description,
    children,
}: SettingsPageLayoutProps) {
    const user = usePage<PageProps>().props.auth.user;
    const Layout = user.role === 'admin' ? AdminLayout : UserLayout;

    return (
        <Layout>
            <Head title={`${title} | Settings`} />

            <div className="py-8">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <header className="mb-8">
                        <p className="text-sm font-semibold tracking-wide text-primary">
                            ACCOUNT SETTINGS
                        </p>
                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-onSurface sm:text-4xl">
                            {title}
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-onSurface/60 sm:text-base">
                            {description}
                        </p>
                    </header>

                    <nav
                        aria-label="Settings pages"
                        className="mb-8 flex gap-2 overflow-x-auto border-b border-surfaceContainerHigh"
                    >
                        {tabs.map((tab) => {
                            const active = tab.id === activeTab;

                            return (
                                <Link
                                    key={tab.id}
                                    href={tab.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={`-mb-px shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                                        active
                                            ? 'border-primary text-primary'
                                            : 'border-transparent text-onSurface/55 hover:border-surfaceContainerHigh hover:text-onSurface'
                                    }`}
                                >
                                    {tab.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="space-y-6">{children}</div>
                </div>
            </div>
        </Layout>
    );
}
