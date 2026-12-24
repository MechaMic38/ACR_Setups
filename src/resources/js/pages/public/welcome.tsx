import { Head, Link } from '@inertiajs/react';
import {
    FiAward,
    FiClock,
    FiFilter,
    FiMapPin,
    FiSearch,
    FiShare2,
    FiUploadCloud,
    FiUsers,
} from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';

import * as webLocationRoutes from '@/routes/locations';
import * as webSetupWizardRoutes from '@/routes/setups/create';
import * as webVehicleRoutes from '@/routes/vehicles';

import UserLayout from '@/layouts/user-layout';
import LinkButton from '@/components/ui/link-button';

export default function Welcome() {
    return (
        <UserLayout>
            <Head title="ACR Setups - Ultimate Setup Hub" />

            {/* Hero Section */}
            <div className="relative bg-surfaceContainer py-20">
                <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
                    <h1 className="mb-6 text-4xl font-bold tracking-tight text-onSurface sm:text-5xl lg:text-6xl">
                        Master Every Stage
                    </h1>
                    <p className="mx-auto mt-4 max-w-2xl text-xl text-onSurface/70">
                        Find and share{' '}
                        <span className="font-medium text-primary">
                            precision-tuned setups
                        </span>{' '}
                        for all Assetto Corsa Rally cars and locations
                    </p>

                    {/* Action Cards Grid */}
                    <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
                        {/* Search by Vehicle Card */}
                        <div className="group rounded-xl border border-surfaceContainerHigh bg-surface p-8 transition-all duration-300 hover:shadow-lg">
                            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 transition-transform duration-300 group-hover:scale-110">
                                <LiaCarSideSolid className="text-2xl text-primary" />
                            </div>
                            <h3 className="mb-4 text-xl font-semibold text-onSurface">
                                Search by Vehicle
                            </h3>
                            <p className="mb-6 text-onSurface/70">
                                Find optimal setups for your favorite rally car
                                across all locations and conditions
                            </p>
                            <LinkButton
                                href={webVehicleRoutes.index.url()}
                                variant='primary'
                                appearance='solid'
                                size='lg'
                                className="rounded-xl px-6 py-3"
                            >
                                <FiSearch className="mr-2" />
                                Browse Vehicles
                            </LinkButton>
                        </div>

                        {/* Search by Location Card */}
                        <div className="group rounded-xl border border-surfaceContainerHigh bg-surface p-8 transition-all duration-300 hover:shadow-lg">
                            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-secondary/10 transition-transform duration-300 group-hover:scale-110">
                                <FiMapPin className="text-2xl text-secondary" />
                            </div>
                            <h3 className="mb-4 text-xl font-semibold text-onSurface">
                                Search by Location
                            </h3>
                            <p className="mb-6 text-onSurface/70">
                                Discover the best setups for specific rally
                                stages and surface conditions
                            </p>
                            <LinkButton
                                href={webLocationRoutes.index.url()}
                                variant='secondary'
                                appearance='solid'
                                size='lg'
                                className="rounded-xl px-6 py-3"
                            >
                                <FiMapPin className="mr-2" />
                                Explore Locations
                            </LinkButton>
                        </div>

                        {/* Share Setup Card */}
                        <div className="group rounded-xl border border-surfaceContainerHigh bg-surface p-8 transition-all duration-300 hover:shadow-lg">
                            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-tertiary/10 transition-transform duration-300 group-hover:scale-110">
                                <FiShare2 className="text-2xl text-tertiary" />
                            </div>
                            <h3 className="mb-4 text-xl font-semibold text-onSurface">
                                Share Your Setup
                            </h3>
                            <p className="mb-6 text-onSurface/70">
                                Contribute to the community by sharing your
                                winning configurations and tuning expertise
                            </p>
                            <LinkButton
                                href={webSetupWizardRoutes.location.url()}
                                variant='tertiary'
                                appearance='solid'
                                size='lg'
                                className="rounded-xl px-6 py-3"
                            >
                                <FiUploadCloud className="mr-2" />
                                Share Setup
                            </LinkButton>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="bg-surface py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-16 text-center">
                        <h2 className="mb-4 text-3xl font-bold text-onSurface">
                            Why Choose Our Setup Hub?
                        </h2>
                        <p className="mx-auto max-w-3xl text-xl text-onSurface/70">
                            The most comprehensive collection of Assetto Corsa
                            Rally setups, curated and tested by the community
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        {[
                            {
                                icon: (
                                    <FiFilter className="h-8 w-8 text-primary" />
                                ),
                                title: 'Advanced Filtering',
                                desc: 'Find exactly what you need with filters for vehicle type, location, surface conditions, weather, and more',
                            },
                            {
                                icon: (
                                    <FiClock className="h-8 w-8 text-secondary" />
                                ),
                                title: 'Always Updated',
                                desc: 'Fresh setups added daily, keeping pace with game updates and meta changes',
                            },
                            {
                                icon: (
                                    <FiUsers className="h-8 w-8 text-tertiary" />
                                ),
                                title: 'Community Driven',
                                desc: 'Learn from experienced players and share your own expertise with fellow enthusiasts',
                            },
                            {
                                icon: (
                                    <FiAward className="h-8 w-8 text-primary" />
                                ),
                                title: 'Quality Rated (not yet)',
                                desc: 'Community ratings help you identify the most effective and reliable setups',
                            },
                            {
                                icon: (
                                    <FiSearch className="h-8 w-8 text-secondary" />
                                ),
                                title: 'Easy Discovery',
                                desc: 'Intuitive search and categorization make finding the perfect setup effortless',
                            },
                            {
                                icon: (
                                    <FiShare2 className="h-8 w-8 text-tertiary" />
                                ),
                                title: 'Simple Sharing',
                                desc: 'Easy-to-use tools for sharing your setups with detailed configuration options',
                            },
                        ].map((feature, index) => (
                            <div
                                key={index}
                                className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6 transition-colors duration-200 hover:border-primary/30"
                            >
                                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-surface">
                                    {feature.icon}
                                </div>
                                <h3 className="mb-2 text-lg font-semibold text-onSurface">
                                    {feature.title}
                                </h3>
                                <p className="text-onSurface/70">
                                    {feature.desc}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Call to Action */}
                    <div className="mt-16 text-center">
                        <h3 className="mb-4 text-2xl font-semibold text-onSurface">
                            Ready to Improve Your Rally Experience?
                        </h3>
                        <p className="mx-auto mb-8 max-w-2xl text-onSurface/70">
                            Join thousands of players who have already found
                            their perfect setups and started winning more stages
                        </p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <LinkButton
                                href={webVehicleRoutes.index.url()}
                                variant='primary'
                                appearance='solid'
                                size='lg'
                                className="rounded-xl px-6 py-3 text-lg"
                            >
                                <LiaCarSideSolid className="mr-3" />
                                Find Vehicle Setups
                            </LinkButton>
                            <LinkButton
                                href={webLocationRoutes.index.url()}
                                variant='secondary'
                                appearance='solid'
                                size='lg'
                                className="rounded-xl px-6 py-3 text-lg"
                            >
                                <FiMapPin className="mr-3" />
                                Explore Locations
                            </LinkButton>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
