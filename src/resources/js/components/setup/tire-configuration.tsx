import { useState } from 'react';

import type { Tire } from '@/types/catalog';
import type { TirePosition } from '@/types/setup-blueprint';
import type { SetupRevisionFieldAnalysis } from '@/types/setup-revision';

import type { SetupConfigurationFormData } from '@/lib/setup-configuration';

import TireListbox from '../ui/listboxes/tire-list-box';
import VehicleDiagram from './vehicle-diagram';

const TIRE_POSITIONS: {
    key: TirePosition;
    label: string;
    axle: string;
}[] = [
    { key: 'FrontLeft', label: 'Front left', axle: 'Front axle' },
    { key: 'FrontRight', label: 'Front right', axle: 'Front axle' },
    { key: 'RearLeft', label: 'Rear left', axle: 'Rear axle' },
    { key: 'RearRight', label: 'Rear right', axle: 'Rear axle' },
];

const POSITION_LAYOUT: Record<TirePosition, string> = {
    FrontLeft: 'lg:col-start-1 lg:row-start-1',
    FrontRight: 'lg:col-start-3 lg:row-start-1',
    RearLeft: 'lg:col-start-1 lg:row-start-2',
    RearRight: 'lg:col-start-3 lg:row-start-2',
};

interface TireConfigurationProps {
    tires: Tire[];
    configuration: SetupConfigurationFormData;
    errors: Record<string, string>;
    disabled?: boolean;
    revisionAnalysis?: Partial<
        Record<TirePosition, SetupRevisionFieldAnalysis>
    >;
    onChange: (position: TirePosition, tireId: string | undefined) => void;
}

export default function TireConfiguration({
    tires,
    configuration,
    errors,
    disabled = false,
    revisionAnalysis,
    onChange,
}: TireConfigurationProps) {
    const [activePosition, setActivePosition] = useState<TirePosition | null>(
        null,
    );

    const issueCount = Object.values(revisionAnalysis ?? {}).filter(
        (field) => field && field.status !== 'compatible',
    ).length;

    return (
        <section
            className={`flex h-full flex-col rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer shadow-sm shadow-black/5`}
        >
            {/* Header */}
            <div className="flex shrink-0 flex-col gap-3 border-b border-surfaceContainerHigh p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div>
                    <h2 className="text-base font-bold text-onSurface">
                        Tire Configuration
                    </h2>

                    <p className="mt-1 max-w-2xl text-xs leading-relaxed text-onSurface/55">
                        Configure each wheel independently. Changing a tire
                        resets the dependent brake selections at that position.
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    {issueCount > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/20 bg-warning/10 px-3 py-1.5 text-[11px] font-semibold text-warning">
                            <span className="h-1.5 w-1.5 rounded-full bg-warning" />
                            {issueCount} to review
                        </span>
                    )}

                    <span className="rounded-full border border-surfaceContainerHigh bg-surface px-3 py-1.5 text-[11px] font-medium text-onSurface/60">
                        4 wheel positions
                    </span>
                </div>
            </div>

            {/* Tire Layout */}
            <div className="relative flex flex-1 flex-col p-4 sm:p-6">
                {/* Subtle Background Glow */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                    <div className="absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[100px]" />
                </div>

                <div className="relative flex flex-1 items-center">
                    <div className="grid w-full grid-cols-2 gap-y-4 sm:grid-cols-[minmax(0,1fr)_150px_minmax(0,1fr)] sm:grid-rows-[1fr_1fr]">
                        {/* Vehicle Diagram */}
                        <div className="col-span-2 flex items-center justify-center sm:col-span-1 sm:col-start-2 sm:row-span-2 sm:row-start-1">
                            <VehicleDiagram
                                activePosition={activePosition}
                                revisionAnalysis={revisionAnalysis}
                                errors={errors}
                            />
                        </div>

                        {/* Tire Selectors */}
                        {TIRE_POSITIONS.map(({ key, label, axle }) => {
                            const selectedTire =
                                tires.find(
                                    (tire) =>
                                        tire.id === configuration.tires[key],
                                ) ?? null;

                            const field = revisionAnalysis?.[key];

                            const needsReview = Boolean(
                                field && field.status !== 'compatible',
                            );

                            const hasError =
                                errors?.['configuration.tires'] ||
                                errors?.[`tires.${key}`];

                            const overlayStyle = hasError
                                ? 'bg-error/3'
                                : needsReview
                                  ? 'bg-warning/3'
                                  : activePosition === key
                                    ? 'bg-primary/3'
                                    : 'bg-transparent';

                            const borderStyle = hasError
                                ? 'border-error/50'
                                : needsReview
                                  ? 'border-warning/40'
                                  : activePosition === key
                                    ? 'border-primary/50'
                                    : 'border-surfaceContainerHigh';

                            return (
                                <div
                                    key={key}
                                    onMouseEnter={() => setActivePosition(key)}
                                    onMouseLeave={() => setActivePosition(null)}
                                    onFocusCapture={() =>
                                        setActivePosition(key)
                                    }
                                    onBlurCapture={() =>
                                        setActivePosition(null)
                                    }
                                    className={`relative min-w-0 rounded-xl border bg-surface p-3 shadow-sm transition-all duration-200 sm:p-4 ${borderStyle}`}
                                >
                                    {/* Status Overlay */}
                                    <div
                                        aria-hidden="true"
                                        className={`pointer-events-none absolute inset-0 transition-colors duration-200 ${overlayStyle}`}
                                    />

                                    {/* Card Content */}
                                    <div className="relative">
                                        {/* Position Heading */}
                                        <div className="mb-3 flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-semibold tracking-[0.15em] text-primary uppercase">
                                                    {axle}
                                                </p>

                                                <h3 className="mt-1 text-sm font-bold text-onSurface">
                                                    {label}
                                                </h3>
                                            </div>

                                            {(hasError && (
                                                <span className="shrink-0 rounded-full bg-error/10 px-2 py-1 text-[10px] font-semibold text-error">
                                                    Required
                                                </span>
                                            )) ||
                                                (needsReview && (
                                                    <span className="shrink-0 rounded-full bg-warning/10 px-2 py-1 text-[10px] font-semibold text-warning">
                                                        Review
                                                    </span>
                                                ))}
                                        </div>

                                        {/* Tire Selector */}
                                        <TireListbox
                                            options={tires}
                                            selectedOption={selectedTire}
                                            placeholder="Select a tire"
                                            disabled={
                                                disabled || tires.length === 0
                                            }
                                            onChange={(value) =>
                                                onChange(key, value?.id)
                                            }
                                        />

                                        {/* Revision Information */}
                                        {needsReview && (
                                            <div className="mt-3 space-y-1 text-[11px] leading-relaxed text-error">
                                                {field?.errors?.length ? (
                                                    field.errors.map(
                                                        (error, index) => (
                                                            <p
                                                                key={`${key}-error-${index}`}
                                                            >
                                                                {error}
                                                            </p>
                                                        ),
                                                    )
                                                ) : (
                                                    <p>
                                                        Review this tire
                                                        selection.
                                                    </p>
                                                )}

                                                {field?.value &&
                                                    !selectedTire && (
                                                        <p className="break-all text-onSurface/60">
                                                            Stored value:{' '}
                                                            {String(
                                                                field.value,
                                                            )}
                                                        </p>
                                                    )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* No Tires Available */}
                {tires.length === 0 && (
                    <div
                        role="status"
                        className="mt-5 rounded-xl border border-warning/20 bg-warning/5 px-4 py-3 text-center text-xs text-onSurface/65"
                    >
                        No tires are available for this location.
                    </div>
                )}
            </div>
        </section>
    );
}
