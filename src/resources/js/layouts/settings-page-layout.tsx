import type { ReactNode } from 'react';

import { Head, Link, usePage } from '@inertiajs/react';
import { FiSettings } from 'react-icons/fi';

import type { PageProps } from '@/types/page-props';

import * as webSettingsAccountRoutes from '@/routes/settings/account';
import * as webSettingsProfileRoutes from '@/routes/settings/profile';
import * as webSettingsSecurityRoutes from '@/routes/settings/security';

import AdminLayout from '@/layouts/admin-layout';
import UserLayout from '@/layouts/user-layout';

import SettingsHero from '../components/ui/heroes/settings-hero';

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

            <SettingsHero
                title={title}
                description={description}
                icon={<FiSettings className="relative text-4xl" />}
            />

            <div className="py-8">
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
        </Layout>
    );
}
