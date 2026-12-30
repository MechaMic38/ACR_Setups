import { Head, usePage } from '@inertiajs/react';
import { BsWrenchAdjustable } from 'react-icons/bs';
import {
    FiArrowRight,
    FiClock,
    FiFilter,
    FiMapPin,
    FiSearch,
    FiShare2,
    FiSliders,
    FiUploadCloud,
    FiUsers,
} from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';

import * as webLocationRoutes from '@/routes/locations';
import * as webProfileSetupRoutes from '@/routes/profile/setups';
import * as webSetupWizardRoutes from '@/routes/setups/create';
import * as webVehicleRoutes from '@/routes/vehicles';

import UserLayout from '@/layouts/user-layout';

import LinkButton from '@/components/ui/link-button';

const features = [
    {
        icon: FiFilter,
        title: 'Advanced Filtering',
        description:
            'Narrow down your search using vehicle, location, surface conditions, and other relevant criteria.',
        color: 'primary',
    },
    {
        icon: FiSliders,
        title: 'Detailed Configurations',
        description:
            'Explore carefully structured setup configurations and the individual adjustments behind them.',
        color: 'secondary',
    },
    {
        icon: FiClock,
        title: 'Game Version Compatibility',
        description:
            'Keep track of setup compatibility as the game evolves and vehicle configurations change.',
        color: 'tertiary',
    },
    {
        icon: FiSearch,
        title: 'Easy Discovery',
        description:
            'Browse vehicles and rally locations to find setups suited to your next stage.',
        color: 'primary',
    },
    {
        icon: FiUsers,
        title: 'Community Driven',
        description:
            'Discover configurations shared by other rally enthusiasts and learn from their experience.',
        color: 'secondary',
    },
    {
        icon: FiShare2,
        title: 'Simple Sharing',
        description:
            'Create and publish your own configurations, helping other players improve their rally experience.',
        color: 'tertiary',
    },
] as const;

const featureIconStyles = {
    primary: 'bg-primary/10 text-primary',
    secondary: 'bg-secondary/10 text-secondary',
    tertiary: 'bg-tertiary/10 text-tertiary',
};

export default function Welcome() {
    const { props } = usePage();

    const hasReachedSetupLimit =
        props.auth.user?.setupQuota?.canCreate === false;

    return (
        <UserLayout contentClassName="p-0">
            <Head title="ACR Setups - Your Rally Setup Hub" />

            {/* Hero Section */}
            <section className="relative isolate overflow-hidden border-b border-surfaceContainerHigh bg-surfaceContainer">
                {/* Background Effects */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    {/* Main glow */}
                    <div className="absolute -top-64 left-1/2 h-[600px] w-[900px] -translate-x-1/2">
                        <div className="ambient-drift h-full w-full rounded-full bg-primary/25 blur-[110px]" />
                    </div>

                    {/* Secondary glow */}
                    <div className="ambient-drift-reverse absolute top-40 -right-48 h-[500px] w-[500px] rounded-full bg-new/20 blur-[110px]" />

                    {/* Tertiary glow */}
                    <div className="ambient-pulse absolute -bottom-64 -left-48 h-[500px] w-[500px] rounded-full bg-tertiary/20 blur-[110px]" />

                    {/* Technical grid */}
                    <div className="welcome-grid absolute inset-0" />

                    {/* Bottom gradient */}
                    <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-surfaceContainer to-transparent" />
                </div>

                <div className="relative mx-auto max-w-7xl px-4 pt-24 pb-20 text-center sm:px-6 sm:pt-32 sm:pb-28 lg:px-8">
                    {/* Intro Badge */}
                    <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 backdrop-blur-sm">
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-50" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                        </span>
                        <span className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            Assetto Corsa Rally Setup Hub
                        </span>
                    </div>

                    {/* Main Heading */}
                    <h1 className="mx-auto max-w-4xl text-5xl leading-[1.1] font-black tracking-tight text-onSurface sm:text-6xl lg:text-7xl">
                        Every Stage.
                        <br />
                        Every Car.
                        <br />
                        <span className="bg-gradient-to-r from-primary via-secondary to-tertiary bg-clip-text text-transparent">
                            Your Perfect Setup.
                        </span>
                    </h1>

                    <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-onSurface/70 sm:text-xl">
                        Your home for Assetto Corsa Rally setups. Discover
                        configurations, explore rally locations, and share your
                        own tuning expertise with the community.
                    </p>

                    {/* Main Actions */}
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                        <LinkButton
                            href={webVehicleRoutes.index.url()}
                            variant="primary"
                            appearance="solid"
                            size="lg"
                            className="rounded-xl px-7 py-3.5"
                        >
                            <LiaCarSideSolid className="text-xl" />
                            Browse Vehicles
                            <FiArrowRight className="ml-1" />
                        </LinkButton>

                        <LinkButton
                            href={webLocationRoutes.index.url()}
                            variant="secondary"
                            appearance="surfaceLit"
                            size="lg"
                            className="rounded-xl px-7 py-3.5"
                        >
                            <FiMapPin />
                            Explore Locations
                        </LinkButton>
                    </div>

                    {/* Decorative bottom indicator */}
                    <div className="mt-20 flex flex-col items-center gap-3 text-onSurface/40">
                        <span className="text-[10px] font-semibold tracking-[0.3em] uppercase">
                            Explore the platform
                        </span>
                        <div className="h-10 w-px bg-gradient-to-b from-primary/60 to-transparent" />
                    </div>
                </div>
            </section>

            {/* Main Actions Section */}
            <section className="relative overflow-hidden bg-surface py-20 sm:py-24">
                <div className="pointer-events-none absolute top-0 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]" />

                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-12">
                        <p className="mb-3 text-xs font-bold tracking-[0.25em] text-primary uppercase">
                            Get started
                        </p>
                        <h2 className="text-3xl font-bold text-onSurface sm:text-4xl">
                            Where do you want to go?
                        </h2>
                        <p className="mt-4 max-w-2xl text-onSurface/60">
                            Whether you're looking for a new configuration or
                            ready to share your own, everything starts here.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        {/* Vehicle Card */}
                        <div className="group relative overflow-hidden rounded-2xl border border-primary/15 bg-surfaceContainer p-8 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5">
                            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-primary/10 opacity-0 blur-[70px] transition-opacity duration-500 group-hover:opacity-100" />

                            <div className="relative">
                                <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                                    <LiaCarSideSolid className="text-3xl" />
                                </div>

                                <h3 className="text-xl font-bold text-onSurface">
                                    Find Your Vehicle
                                </h3>

                                <p className="mt-3 min-h-20 leading-relaxed text-onSurface/60">
                                    Explore the available rally cars and
                                    discover configurations tailored to your
                                    vehicle.
                                </p>

                                <LinkButton
                                    href={webVehicleRoutes.index.url()}
                                    variant="primary"
                                    appearance="surfaceLit"
                                    size="lg"
                                    className="mt-6 w-full justify-center"
                                >
                                    <FiSearch />
                                    Browse Vehicles
                                    <FiArrowRight className="ml-auto" />
                                </LinkButton>
                            </div>
                        </div>

                        {/* Location Card */}
                        <div className="group relative overflow-hidden rounded-2xl border border-secondary/15 bg-surfaceContainer p-8 transition-all duration-300 hover:-translate-y-1 hover:border-secondary/40 hover:shadow-xl hover:shadow-secondary/5">
                            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-secondary/10 opacity-0 blur-[70px] transition-opacity duration-500 group-hover:opacity-100" />

                            <div className="relative">
                                <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-secondary/20 bg-secondary/10 text-secondary transition-transform duration-300 group-hover:scale-110">
                                    <FiMapPin className="text-2xl" />
                                </div>

                                <h3 className="text-xl font-bold text-onSurface">
                                    Discover Locations
                                </h3>

                                <p className="mt-3 min-h-20 leading-relaxed text-onSurface/60">
                                    Find setups for your favorite rally stages
                                    and explore different surface conditions.
                                </p>

                                <LinkButton
                                    href={webLocationRoutes.index.url()}
                                    variant="secondary"
                                    appearance="surfaceLit"
                                    size="lg"
                                    className="mt-6 w-full justify-center"
                                >
                                    <FiMapPin />
                                    Explore Locations
                                    <FiArrowRight className="ml-auto" />
                                </LinkButton>
                            </div>
                        </div>

                        {/* Sharing Card */}
                        <div className="group relative overflow-hidden rounded-2xl border border-tertiary/15 bg-surfaceContainer p-8 transition-all duration-300 hover:-translate-y-1 hover:border-tertiary/40 hover:shadow-xl hover:shadow-tertiary/5">
                            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-tertiary/10 opacity-0 blur-[70px] transition-opacity duration-500 group-hover:opacity-100" />

                            <div className="relative">
                                <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-tertiary/20 bg-tertiary/10 text-tertiary transition-transform duration-300 group-hover:scale-110">
                                    <FiUploadCloud className="text-2xl" />
                                </div>

                                <h3 className="text-xl font-bold text-onSurface">
                                    Share Your Expertise
                                </h3>

                                <p className="mt-3 min-h-20 leading-relaxed text-onSurface/60">
                                    Share your own configurations and contribute
                                    to the growing rally community.
                                </p>

                                <LinkButton
                                    href={
                                        hasReachedSetupLimit
                                            ? webProfileSetupRoutes.index.url()
                                            : webSetupWizardRoutes.location.url()
                                    }
                                    variant="tertiary"
                                    appearance="surfaceLit"
                                    size="lg"
                                    className="mt-6 w-full justify-center"
                                >
                                    {hasReachedSetupLimit ? (
                                        <>
                                            <BsWrenchAdjustable />
                                            Manage Your Setups
                                        </>
                                    ) : (
                                        <>
                                            <FiUploadCloud />
                                            Share a Setup
                                        </>
                                    )}
                                    <FiArrowRight className="ml-auto" />
                                </LinkButton>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="relative overflow-hidden border-y border-surfaceContainerHigh bg-surfaceContainer py-20 sm:py-24">
                <div className="pointer-events-none absolute top-1/4 -right-48 h-96 w-96 rounded-full bg-secondary/10 blur-[120px]" />

                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-14 max-w-2xl">
                        <p className="mb-3 text-xs font-bold tracking-[0.25em] text-primary uppercase">
                            Built for rally enthusiasts
                        </p>
                        <h2 className="text-3xl font-bold text-onSurface sm:text-4xl">
                            Everything you need to tune your experience.
                        </h2>
                        <p className="mt-5 leading-relaxed text-onSurface/60">
                            From discovering new configurations to sharing your
                            own, ACR Setups brings the rally setup experience
                            together in one place.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature) => {
                            const Icon = feature.icon;

                            return (
                                <div
                                    key={feature.title}
                                    className="group rounded-xl border border-surfaceContainerHigh bg-surface p-6 transition-all duration-300 hover:border-primary/30 hover:bg-surfaceContainerHigh"
                                >
                                    <div
                                        className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${featureIconStyles[feature.color]}`}
                                    >
                                        <Icon className="h-6 w-6" />
                                    </div>

                                    <h3 className="mb-3 text-lg font-semibold text-onSurface">
                                        {feature.title}
                                    </h3>

                                    <p className="text-sm leading-relaxed text-onSurface/60">
                                        {feature.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="relative isolate overflow-hidden bg-surface py-24">
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute top-0 left-1/2 h-96 w-[700px] -translate-x-1/2">
                        <div className="ambient-drift h-full w-full rounded-full bg-primary/20 blur-[120px]" />
                    </div>

                    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-surfaceContainer/50 to-transparent" />
                </div>

                <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                        <LiaCarSideSolid className="text-4xl" />
                    </div>

                    <h2 className="text-3xl font-bold text-onSurface sm:text-4xl">
                        Ready for your next stage?
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-onSurface/60">
                        Find your next setup, explore new locations, and share
                        your knowledge with fellow rally enthusiasts.
                    </p>

                    <div className="mt-9 flex flex-wrap justify-center gap-4">
                        <LinkButton
                            href={webVehicleRoutes.index.url()}
                            variant="primary"
                            appearance="solid"
                            size="lg"
                            className="px-7 py-3"
                        >
                            <LiaCarSideSolid className="text-xl" />
                            Find Your Setup
                            <FiArrowRight />
                        </LinkButton>

                        <LinkButton
                            href={webLocationRoutes.index.url()}
                            variant="secondary"
                            appearance="surfaceLit"
                            size="lg"
                            className="px-7 py-3"
                        >
                            <FiMapPin />
                            Explore Stages
                        </LinkButton>
                    </div>
                </div>
            </section>
        </UserLayout>
    );
}
