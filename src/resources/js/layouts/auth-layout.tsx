import { PropsWithChildren } from 'react';

import { Link } from '@inertiajs/react';

import ApplicationLogo from '@/components/application-logo';

interface GuestLayoutProps extends PropsWithChildren {
    header?: React.ReactNode;
}

export default function Auth({ children, header }: GuestLayoutProps) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-primaryContainer/50 via-surface to-tertiaryContainer/50 p-4">
            <div className="w-full max-w-md">
                {/* Logo Header */}
                <div className="mb-8 text-center">
                    <Link href="/" className="inline-block">
                        <ApplicationLogo className="mx-auto h-16 w-auto" />
                    </Link>
                    {header}
                </div>

                {/* Content Card */}
                <div className="rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer p-8 shadow-2xl">
                    {children}
                </div>

                {/* Footer */}
                <div className="mt-6 text-center">
                    <p className="text-sm text-onSurface/70">
                        © 2026 ACR Setups. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
}
