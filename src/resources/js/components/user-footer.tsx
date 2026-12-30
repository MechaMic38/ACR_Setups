import { Link } from '@inertiajs/react';
import { FiMapPin, FiUploadCloud } from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';

import * as webLocationRoutes from '@/routes/locations';
import * as webSetupWizardRoutes from '@/routes/setups/create';
import * as webVehicleRoutes from '@/routes/vehicles';

export default function UserFooter() {
    return (
        <footer className="border-t border-surfaceContainerHigh bg-surfaceContainer">
            <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
                {/* Brand */}
                <div className="space-y-2">
                    <Link
                        href={webVehicleRoutes.index.url()}
                        className="text-lg font-bold tracking-tight text-onSurface transition-colors hover:text-primary"
                    >
                        ACR Setups
                    </Link>

                    <p className="text-sm text-onSurface/50">
                        Your home for Assetto Corsa Rally setups.
                    </p>
                </div>

                {/* Navigation */}
                <nav
                    aria-label="Footer navigation"
                    className="flex flex-wrap gap-x-6 gap-y-3"
                >
                    <Link
                        href={webVehicleRoutes.index.url()}
                        className="inline-flex items-center gap-2 text-sm text-onSurface/60 transition-colors hover:text-primary"
                    >
                        <LiaCarSideSolid className="text-lg" />
                        Vehicles
                    </Link>

                    <Link
                        href={webLocationRoutes.index.url()}
                        className="inline-flex items-center gap-2 text-sm text-onSurface/60 transition-colors hover:text-primary"
                    >
                        <FiMapPin />
                        Locations
                    </Link>

                    <Link
                        href={webSetupWizardRoutes.location.url()}
                        className="inline-flex items-center gap-2 text-sm text-onSurface/60 transition-colors hover:text-primary"
                    >
                        <FiUploadCloud />
                        Share a Setup
                    </Link>
                </nav>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-surfaceContainerHigh">
                <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-onSurface/40 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <span>
                        © {new Date().getFullYear()} ACR Setups. All rights
                        reserved.
                    </span>

                    <span>Made for the stages.</span>
                </div>
            </div>
        </footer>
    );
}
