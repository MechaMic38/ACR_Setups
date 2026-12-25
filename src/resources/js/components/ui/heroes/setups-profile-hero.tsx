import { BsWrenchAdjustable } from 'react-icons/bs';
import { FiArrowRight, FiPlus } from 'react-icons/fi';

import * as webSetupWizardRoutes from '@/routes/setups/create';

import LinkButton from '../link-button';

export default function SetupsProfileHero() {
    return (
        <section className="relative isolate overflow-hidden border-b border-surfaceContainerHigh bg-surfaceContainer">
            {/* Background Effects */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {/* Main Glow */}
                <div className="absolute -top-56 left-[10%] h-[500px] w-[700px]">
                    <div className="ambient-drift h-full w-full rounded-full bg-primary/20 blur-[120px]" />
                </div>

                {/* Secondary Glow */}
                <div className="ambient-drift-reverse absolute top-0 -right-40 h-[400px] w-[400px] rounded-full bg-secondary/15 blur-[120px]" />

                {/* Technical Grid */}
                <div className="welcome-grid absolute inset-0" />

                {/* Bottom Gradient */}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-surfaceContainer to-transparent" />
            </div>

            {/* Content */}
            <div className="relative mx-auto flex max-w-7xl flex-col gap-7 px-4 py-10 sm:px-6 sm:py-14 md:flex-row md:items-center md:justify-between lg:px-8">
                {/* Page Introduction */}
                <div>
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold tracking-widest text-primary uppercase backdrop-blur-sm">
                        <BsWrenchAdjustable />
                        Your Workspace
                    </div>

                    <h1 className="text-4xl font-black tracking-tight text-onSurface sm:text-5xl">
                        My{' '}
                        <span className="welcome-title-gradient bg-gradient-to-r from-primary via-secondary to-tertiary bg-clip-text text-transparent">
                            Setups
                        </span>
                    </h1>

                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-onSurface/65 sm:text-base">
                        Manage your rally configurations, keep track of
                        compatibility updates, and share your latest creations
                        with the community.
                    </p>
                </div>

                {/* Create Setup Action */}
                <div className="relative shrink-0">
                    <div className="ambient-pulse pointer-events-none absolute -inset-5 rounded-2xl bg-primary/15 blur-2xl" />

                    <LinkButton
                        href={webSetupWizardRoutes.location()}
                        className="relative w-full justify-center rounded-xl px-6 py-3.5 shadow-lg shadow-primary/10 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20 sm:w-auto"
                        variant="primary"
                        appearance="solid"
                        size="lg"
                    >
                        <FiPlus />
                        Create New Setup
                        <FiArrowRight />
                    </LinkButton>
                </div>
            </div>
        </section>
    );
}
