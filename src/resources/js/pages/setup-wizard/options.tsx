import { useEffect, useState } from 'react';

import { Head, router } from '@inertiajs/react';
import {
    FiCheck,
    FiChevronLeft,
    FiChevronRight,
    FiCloud,
    FiMapPin,
} from 'react-icons/fi';
import { LiaCarSideSolid } from 'react-icons/lia';

import { Location, Vehicle } from '@/types/catalog';

import { SURFACE_CONDITIONS_MAP } from '@/constants';

import * as webSetupWizardRoutes from '@/routes/setups/create';

import * as apiLocationRoutes from '@/routes/api/locations';
import * as apiVehicleRoutes from '@/routes/api/vehicles';

import useAxiosForm from '@/hooks/use-axios-form';

import UserLayout from '@/layouts/user-layout';

import Button from '@/components/ui/button';
import SetupWizardHero from '@/components/ui/heroes/setup-wizard-hero';

interface SetupCreateOptionsProps {
    location_id: string;
    vehicle_id: string;
}

export default function SetupCreateOptions({
    location_id,
    vehicle_id,
}: SetupCreateOptionsProps) {
    const { get: getLocation, isProcessing: isProcessingLocation } =
        useAxiosForm<Location>([]);
    const { get: getVehicle, isProcessing: isProcessingVehicle } =
        useAxiosForm<Vehicle>([]);

    const [location, setLocation] = useState<Location | null>(null);
    const [vehicle, setVehicle] = useState<Vehicle | null>(null);

    const [options, setOptions] = useState({
        surface_condition: '',
    });

    const surfaceConditions = Object.keys(SURFACE_CONDITIONS_MAP) as Array<
        keyof typeof SURFACE_CONDITIONS_MAP
    >;

    const selectedCondition = surfaceConditions.find(
        (condition) => condition === options.surface_condition,
    );

    const selectedConditionConfig = selectedCondition
        ? SURFACE_CONDITIONS_MAP[selectedCondition]
        : null;

    // Fetch location details
    useEffect(() => {
        getLocation(apiLocationRoutes.show.url(location_id), {
            onSuccess: (response) => {
                setLocation(response.data);
            },
        });
        getVehicle(apiVehicleRoutes.show.url(vehicle_id), {
            onSuccess: (response) => {
                setVehicle(response.data);
            },
        });
    }, []);

    const proceedToConfiguration = () => {
        if (!canProceed) return;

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

    const canProceed = Boolean(options.surface_condition);

    return (
        <UserLayout contentClassName="p-0">
            <Head title="Create Setup - Choose Options" />

            <div className="relative isolate mx-auto w-full max-w-7xl px-4 py-10 pb-40 sm:px-6 sm:py-12 lg:px-8">
                {/* Wizard Hero */}
                <SetupWizardHero
                    step={3}
                    title="Define your rally conditions"
                    subTitle="Choose the conditions your setup will be built
                                for. One last step before configuring your
                                vehicle."
                />

                {/* Selected Location and Vehicle Context */}
                <div className="mx-auto mb-8 grid w-full max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Location */}
                    {location ? (
                        <div className="flex min-h-[88px] w-full min-w-0 items-center gap-4 rounded-2xl border border-surfaceContainerHigh/80 bg-surfaceContainer/60 p-4">
                            <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surface">
                                {location.imgBannerPath ? (
                                    <img
                                        src={location.imgBannerPath}
                                        alt=""
                                        className="h-full w-full object-contain"
                                    />
                                ) : (
                                    <FiMapPin className="h-5 w-5 text-onSurface/40" />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="mb-1 text-[10px] font-semibold tracking-widest text-onSurface/50 uppercase">
                                    Selected Location
                                </p>

                                <p className="truncate text-sm font-semibold text-onSurface sm:text-base">
                                    {location.name}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex min-h-[88px] w-full min-w-0 items-center gap-4 rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/60 p-4">
                            <div className="h-14 w-20 shrink-0 animate-pulse rounded-xl bg-surfaceContainerHigh" />

                            <div className="min-w-0 flex-1 space-y-2">
                                <div className="h-3 w-28 animate-pulse rounded bg-surfaceContainerHigh" />
                                <div className="h-4 w-3/4 max-w-48 animate-pulse rounded bg-surfaceContainerHigh" />
                            </div>
                        </div>
                    )}

                    {/* Vehicle */}
                    {vehicle ? (
                        <div className="flex min-h-[88px] w-full min-w-0 items-center gap-4 rounded-2xl border border-surfaceContainerHigh/80 bg-surfaceContainer/60 p-4">
                            <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surface">
                                {vehicle.imgPath ? (
                                    <img
                                        src={vehicle.imgPath}
                                        alt=""
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <LiaCarSideSolid className="h-5 w-5 text-onSurface/40" />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="mb-1 text-[10px] font-semibold tracking-widest text-onSurface/50 uppercase">
                                    Selected Vehicle
                                </p>

                                <p className="truncate text-sm font-semibold text-onSurface sm:text-base">
                                    {vehicle.name}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex min-h-[88px] w-full min-w-0 items-center gap-4 rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/60 p-4">
                            <div className="h-14 w-20 shrink-0 animate-pulse rounded-xl bg-surfaceContainerHigh" />

                            <div className="min-w-0 flex-1 space-y-2">
                                <div className="h-3 w-28 animate-pulse rounded bg-surfaceContainerHigh" />
                                <div className="h-4 w-3/4 max-w-48 animate-pulse rounded bg-surfaceContainerHigh" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Surface Condition Selection */}
                <section className="mx-auto max-w-5xl">
                    {/* Section Heading */}
                    <div className="mb-6">
                        <p className="mb-1 text-xs font-semibold tracking-widest text-primary uppercase">
                            Conditions Configuration
                        </p>

                        <h2 className="text-xl font-bold text-onSurface sm:text-2xl">
                            What's the surface like?
                        </h2>

                        <p className="mt-1 text-sm text-onSurface/60">
                            Select the surface condition you want your setup to
                            target.
                        </p>
                    </div>

                    {/* Condition Cards */}
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {surfaceConditions.map((condition) => {
                            const config = SURFACE_CONDITIONS_MAP[condition];

                            const isSelected =
                                options.surface_condition === condition;

                            return (
                                <button
                                    key={condition}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() =>
                                        setOptions((current) => ({
                                            ...current,
                                            surface_condition: condition,
                                        }))
                                    }
                                    className={`group relative isolate flex min-h-48 flex-col items-center justify-center overflow-hidden rounded-2xl border bg-surface px-5 py-6 text-center shadow-sm transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                                        isSelected
                                            ? 'border-primary/55 shadow-lg shadow-primary/10'
                                            : 'border-surfaceContainerHigh hover:border-primary/30'
                                    }`}
                                >
                                    {/* Selection Overlay */}
                                    <div
                                        aria-hidden="true"
                                        className={`pointer-events-none absolute inset-px rounded-[15px] transition-colors duration-200 ${
                                            isSelected
                                                ? 'bg-primary/10'
                                                : 'bg-transparent group-hover:bg-primary/[0.04]'
                                        }`}
                                    />

                                    {/* Selected Indicator */}
                                    {isSelected && (
                                        <div className="absolute top-3 right-3 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-onPrimary shadow-sm">
                                            <FiCheck className="h-3.5 w-3.5" />
                                        </div>
                                    )}

                                    <div className="relative z-10 flex flex-col items-center">
                                        {/* Condition Icon */}
                                        <div
                                            className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors duration-200 ${
                                                isSelected
                                                    ? 'border-primary/25 bg-primary/15 text-primary'
                                                    : 'border-surfaceContainerHigh bg-surfaceContainer text-onSurface/70 group-hover:border-primary/20 group-hover:text-primary'
                                            }`}
                                        >
                                            <span className="flex items-center justify-center text-2xl">
                                                {config.icon}
                                            </span>
                                        </div>

                                        {/* Condition Name */}
                                        <span
                                            className={`text-base font-semibold transition-colors duration-200 ${
                                                isSelected
                                                    ? 'text-primary'
                                                    : 'text-onSurface'
                                            }`}
                                        >
                                            {config.text}
                                        </span>

                                        <span className="mt-2 text-xs text-onSurface/45">
                                            {isSelected
                                                ? 'Selected condition'
                                                : 'Select this condition'}
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </section>
            </div>

            {/* Persistent Selection Bar */}
            <div className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-5xl sm:inset-x-6 sm:bottom-5">
                <div className="rounded-2xl border border-surfaceContainerHigh/90 bg-surfaceContainer/95 p-3 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        {/* Selected Condition */}
                        <div
                            className="flex min-w-0 items-center gap-3"
                            aria-live="polite"
                            aria-atomic="true"
                        >
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-surfaceContainerHigh bg-surface text-primary">
                                {selectedConditionConfig ? (
                                    <span className="text-xl">
                                        {selectedConditionConfig.icon}
                                    </span>
                                ) : (
                                    <FiCloud className="h-5 w-5 text-onSurface/40" />
                                )}
                            </div>

                            <div className="min-w-0">
                                <p className="text-[10px] font-semibold tracking-widest text-onSurface/50 uppercase">
                                    {selectedConditionConfig
                                        ? 'Selected Surface Condition'
                                        : 'Waiting for Selection'}
                                </p>

                                <p className="truncate text-sm font-semibold text-onSurface sm:text-base">
                                    {selectedConditionConfig?.text ||
                                        'Choose a surface condition'}
                                </p>

                                <p className="truncate text-xs text-onSurface/50">
                                    {canProceed
                                        ? 'Ready to configure your setup'
                                        : 'Select an option to continue'}
                                </p>
                            </div>
                        </div>

                        {/* Navigation Actions */}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <Button
                                onClick={goBack}
                                variant="secondary"
                                appearance="surfaceUnlit"
                                size="lg"
                                className="w-full rounded-xl bg-surfaceContainer px-4 py-3 text-onSurface hover:bg-surfaceContainerHigh sm:w-auto"
                            >
                                <FiChevronLeft />
                                Back to Vehicles
                            </Button>

                            <Button
                                onClick={proceedToConfiguration}
                                disabled={!canProceed}
                                variant="primary"
                                appearance="solid"
                                size="lg"
                                className="w-full rounded-xl px-5 py-3 sm:w-auto"
                            >
                                Configure Setup
                                <FiChevronRight />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
