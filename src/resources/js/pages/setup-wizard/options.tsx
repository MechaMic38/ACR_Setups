import { JSX, useEffect, useState } from 'react';

import { Head, router } from '@inertiajs/react';
import { BsGear } from 'react-icons/bs';
import { FiCheck, FiChevronLeft, FiCloud } from 'react-icons/fi';

import { Location } from '@/types';

import { SURFACE_CONDITIONS_MAP } from '@/constants';

import * as webSetupWizardRoutes from '@/routes/setups/create';

import * as apiLocationRoutes from '@/routes/api/locations';

import useAxiosForm from '@/hooks/use-axios-form';

import UserLayout from '@/layouts/user-layout';

import Button from '@/components/ui/button';

export default function SetupCreateOptions({
    location_id,
    vehicle_id,
}: {
    location_id: string;
    vehicle_id: string;
}) {
    const { get: getLocation, isProcessing } = useAxiosForm<Location>([]);

    const [location, setLocation] = useState<Location | null>(null);
    const [options, setOptions] = useState({
        surface_condition: '',
    });

    // Fetch location details
    useEffect(() => {
        getLocation(apiLocationRoutes.show.url(location_id), {
            onSuccess: (response) => {
                setLocation(response.data);
            },
        });
    }, []);

    const proceedToConfiguration = () => {
        router.get(webSetupWizardRoutes.configuration.url(), {
            location_id,
            vehicle_id,
            ...options,
        });
    };

    const goBack = () => {
        router.get(webSetupWizardRoutes.vehicle.url(), {
            location_id,
        });
    };

    const getDisplayIcon = (type: 'surface_condition', value: string) => {
        const maps = {
            surface_condition: SURFACE_CONDITIONS_MAP,
        };

        return (
            (maps[type] as Record<string, { icon: JSX.Element }>)[value]
                ?.icon || null
        );
    };

    // Helper function to get display text for options
    const getDisplayText = (type: 'surface_condition', value: string) => {
        const maps = {
            surface_condition: SURFACE_CONDITIONS_MAP,
        };

        return (
            (maps[type] as Record<string, { text: string }>)[value]?.text ||
            value
        );
    };

    const canProceed = Boolean(options.surface_condition);

    return (
        <UserLayout>
            <Head title="Create Setup - Choose Options" />

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                {/* Progress Steps */}
                <div className="mb-12 text-center">
                    <h1 className="mb-8 text-3xl font-bold text-onSurface">
                        Create New Setup
                    </h1>
                    <div className="mb-6 flex items-center justify-center gap-4">
                        <div className="flex flex-col items-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-surfaceContainer">
                                1
                            </div>
                            <span className="mt-2 text-sm text-onSurface">
                                Location
                            </span>
                        </div>
                        <div className="h-1 w-20 rounded-full bg-primary" />
                        <div className="flex flex-col items-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-surfaceContainer">
                                2
                            </div>
                            <span className="mt-2 text-sm text-onSurface">
                                Vehicle
                            </span>
                        </div>
                        <div className="h-1 w-20 rounded-full bg-primary" />
                        <div className="flex flex-col items-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-surfaceContainer">
                                3
                            </div>
                            <span className="mt-2 text-sm font-medium text-primary">
                                Options
                            </span>
                        </div>
                    </div>
                </div>

                <div className="mx-auto max-w-4xl">
                    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center">
                        {/* Back Button */}
                        <Button
                            onClick={goBack}
                            variant="secondary"
                            appearance="surfaceUnlit"
                            size="lg"
                            className="justify-self-start rounded-xl bg-surfaceContainer px-4 py-2 text-onSurface hover:bg-surfaceContainerHigh"
                        >
                            <FiChevronLeft />
                            Back to Vehicles
                        </Button>

                        {/* Centered Title */}
                        <h2 className="flex items-center justify-self-center text-xl font-semibold text-onSurface">
                            <BsGear className="mr-2 text-2xl text-primary" />
                            Setup Conditions
                        </h2>

                        {/* Right Spacer */}
                        <div />
                    </div>

                    {/* Surface Condition Selection */}
                    <div className="mb-6 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                        <h3 className="mb-6 flex items-center text-lg font-medium text-onSurface">
                            <FiCloud className="mr-2 text-xl text-primary" />
                            Surface Condition
                        </h3>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {Object.keys(SURFACE_CONDITIONS_MAP).map(
                                (condition) => (
                                    <button
                                        key={condition}
                                        onClick={() =>
                                            setOptions({
                                                ...options,
                                                surface_condition: condition,
                                            })
                                        }
                                        className={`flex flex-col items-center rounded-xl border p-4 transition-all duration-200 ${
                                            options.surface_condition ===
                                            condition
                                                ? 'border-primary bg-primary/10 ring-2 ring-primary/20'
                                                : 'border-surfaceContainerHigh bg-surface hover:border-primary/30'
                                        }`}
                                    >
                                        <div className="mb-3">
                                            {getDisplayIcon(
                                                'surface_condition',
                                                condition,
                                            )}
                                        </div>
                                        <span
                                            className={`font-medium ${
                                                options.surface_condition ===
                                                condition
                                                    ? 'text-primary'
                                                    : 'text-onSurface'
                                            }`}
                                        >
                                            {getDisplayText(
                                                'surface_condition',
                                                condition,
                                            )}
                                        </span>
                                        {options.surface_condition ===
                                            condition && (
                                            <div className="mt-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-surfaceContainer">
                                                <FiCheck size={14} />
                                            </div>
                                        )}
                                    </button>
                                ),
                            )}
                        </div>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="mt-12 flex justify-between">
                        <Button
                            onClick={goBack}
                            variant="secondary"
                            appearance="surfaceUnlit"
                            size="lg"
                            className="rounded-xl bg-surfaceContainerHigh px-5 py-3 text-onSurface hover:bg-surfaceContainerHigh/80"
                        >
                            <FiChevronLeft />
                            Back
                        </Button>
                        <Button
                            onClick={proceedToConfiguration}
                            disabled={!canProceed}
                            variant="primary"
                            appearance="solid"
                            size="lg"
                            className="rounded-xl px-5 py-3"
                        >
                            Configure Setup <FiCheck />
                        </Button>
                    </div>

                    {/* Selected Options Preview */}
                    {options.surface_condition && (
                        <div className="mt-8 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
                            <h3 className="mb-4 text-lg font-bold text-onSurface">
                                Selected Options
                            </h3>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                {options.surface_condition && (
                                    <div className="flex items-center">
                                        {getDisplayIcon(
                                            'surface_condition',
                                            options.surface_condition,
                                        )}
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-onSurface/70">
                                                Surface
                                            </p>
                                            <p className="text-onSurface">
                                                {getDisplayText(
                                                    'surface_condition',
                                                    options.surface_condition,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
