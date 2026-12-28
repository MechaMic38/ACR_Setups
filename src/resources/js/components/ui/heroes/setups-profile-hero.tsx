import { BsWrenchAdjustable } from 'react-icons/bs';
import { FiArrowRight, FiLock, FiPlus } from 'react-icons/fi';

import { SetupQuota } from '@/types';

import * as webSetupWizardRoutes from '@/routes/setups/create';

import LinkButton from '../link-button';

interface SetupsProfileHeroProps {
    setupQuota: SetupQuota;
}

export default function SetupsProfileHero({
    setupQuota,
}: SetupsProfileHeroProps) {
    const { used, limit, remaining, canCreate } = setupQuota;

    const usagePercentage =
        limit > 0 ? Math.min((used / limit) * 100, 100) : 100;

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

                {/* Setup Quota and Creation Action */}
                <div className="relative w-full shrink-0 space-y-3 sm:w-auto sm:min-w-64">
                    {/* Quota Indicator */}
                    <div className="rounded-xl border border-surfaceContainerHigh bg-surface/70 p-4 backdrop-blur-sm">
                        <div className="mb-3 flex items-center justify-between gap-4">
                            <span className="text-sm font-semibold text-onSurface">
                                Setup slots
                            </span>

                            <span className="text-sm font-semibold text-onSurface/70 tabular-nums">
                                {used} / {limit}
                            </span>
                        </div>

                        <div
                            className="h-2 overflow-hidden rounded-full bg-surfaceContainerHigh"
                            role="progressbar"
                            aria-label="Setup quota usage"
                            aria-valuemin={0}
                            aria-valuemax={limit}
                            aria-valuenow={Math.min(used, limit)}
                        >
                            <div
                                className={`h-full rounded-full transition-[width] duration-300 ${
                                    canCreate ? 'bg-primary' : 'bg-warning'
                                }`}
                                style={{ width: `${usagePercentage}%` }}
                            />
                        </div>

                        <p className="mt-2 text-xs text-onSurface/60">
                            {canCreate
                                ? `${remaining} ${
                                      remaining === 1 ? 'slot' : 'slots'
                                  } available`
                                : 'You have used all your available slots.'}
                        </p>
                    </div>

                    {/* Create Setup Action */}
                    {canCreate ? (
                        <>
                            <div className="ambient-pulse pointer-events-none absolute -inset-5 rounded-2xl bg-primary/15 blur-2xl" />

                            <LinkButton
                                href={webSetupWizardRoutes.location()}
                                className="relative w-full justify-center rounded-xl px-6 py-3.5 shadow-lg shadow-primary/10 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20 sm:w-full"
                                variant="primary"
                                appearance="solid"
                                size="lg"
                            >
                                <FiPlus />
                                Create New Setup
                                <FiArrowRight />
                            </LinkButton>
                        </>
                    ) : (
                        <button
                            type="button"
                            disabled
                            aria-disabled="true"
                            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-surfaceContainerHigh bg-surfaceContainerHigh px-6 py-3.5 text-sm font-semibold text-onSurface/50"
                        >
                            <FiLock />
                            Setup Limit Reached
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}
