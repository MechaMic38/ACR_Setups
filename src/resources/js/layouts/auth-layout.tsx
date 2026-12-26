import { PropsWithChildren } from 'react';

import { Link } from '@inertiajs/react';

import ApplicationLogo from '@/components/application-logo';

interface GuestLayoutProps extends PropsWithChildren {
    header?: React.ReactNode;
}

export default function Auth({ children, header }: GuestLayoutProps) {
    return (
        <div className="relative isolate flex min-h-screen items-center justify-center overflow-x-hidden bg-linear-to-br from-primaryContainer/40 via-surface to-tertiaryContainer/40 p-4 sm:p-6">
            {/* Ambient Background */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                {/* Technical Grid */}
                <div className="welcome-grid absolute inset-0 opacity-40" />

                {/* Primary Glow */}
                <div className="ambient-drift absolute -top-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-primary/15 blur-3xl" />

                {/* Secondary Glow */}
                <div className="ambient-drift-reverse absolute -right-40 -bottom-40 h-[30rem] w-[30rem] rounded-full bg-tertiary/15 blur-3xl" />

                {/* Center Glow */}
                <div className="absolute top-1/2 left-1/2 h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
            </div>

            {/* Authentication Content */}
            <div className="relative z-10 w-full max-w-md py-8">
                {/* Logo Header */}
                <div className="mb-8 text-center">
                    <Link href="/" className="inline-block">
                        <ApplicationLogo className="mx-auto h-16 w-auto drop-shadow-[0_8px_24px_rgba(207,189,254,0.12)]" />
                    </Link>

                    {header && <div className="mt-5">{header}</div>}
                </div>

                {/* Content Card */}
                <div className="overflow-hidden rounded-2xl border border-surfaceContainerHigh/80 bg-surfaceContainer/90 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
                    {children}
                </div>

                {/* Footer */}
                <div className="mt-6 text-center">
                    <p className="text-xs text-onSurface/50">
                        © {new Date().getFullYear()} ACR Setups. All rights
                        reserved.
                    </p>
                </div>
            </div>
        </div>
    );
}
