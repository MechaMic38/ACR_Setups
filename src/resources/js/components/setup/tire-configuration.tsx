import type { Tire, TirePosition } from '@/types';
import type { SetupRevisionFieldAnalysis } from '@/types/setup-revision';

import type { SetupConfigurationFormData } from '@/lib/setup-configuration';

import TireListbox from '../form/tire-list-box';

const TIRE_POSITIONS: { key: TirePosition; label: string }[] = [
    { key: 'FrontLeft', label: 'Front left' },
    { key: 'FrontRight', label: 'Front right' },
    { key: 'RearLeft', label: 'Rear left' },
    { key: 'RearRight', label: 'Rear right' },
];

interface TireConfigurationProps {
    tires: Tire[];
    configuration: SetupConfigurationFormData;
    disabled?: boolean;
    revisionAnalysis?: Partial<
        Record<TirePosition, SetupRevisionFieldAnalysis>
    >;
    onChange: (position: TirePosition, tireId: string | undefined) => void;
}

export default function TireConfiguration({
    tires,
    configuration,
    disabled = false,
    revisionAnalysis,
    onChange,
}: TireConfigurationProps) {
    const issueCount = Object.values(revisionAnalysis ?? {}).filter(
        (field) => field && field.status !== 'compatible',
    ).length;

    return (
        <section className="rounded-2xl border border-surfaceContainerHigh bg-surface p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-sm font-bold text-onSurface">
                        Tire configuration
                    </h2>
                    <p className="mt-0.5 text-xs text-onSurface/55">
                        Changing a tire resets the dependent brake selections at
                        that position.
                    </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    {issueCount > 0 && (
                        <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                            {issueCount} to review
                        </span>
                    )}
                    <span className="rounded-full bg-surfaceContainer px-3 py-1 text-[11px] font-medium text-onSurface/60">
                        4 positions
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
                {TIRE_POSITIONS.map(({ key, label }) => {
                    const selectedTire =
                        tires.find(
                            (tire) => tire.id === configuration.tires[key],
                        ) || null;
                    const field = revisionAnalysis?.[key];
                    const needsReview = field && field.status !== 'compatible';

                    return (
                        <label key={key} className="block min-w-0">
                            <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-onSurface/75">
                                {label}
                                {needsReview && (
                                    <span
                                        className="h-1.5 w-1.5 rounded-full bg-amber-500"
                                        title="Tire selection needs review"
                                    />
                                )}
                            </span>
                            <TireListbox
                                options={tires}
                                selectedOption={selectedTire}
                                placeholder="Select a tire"
                                disabled={disabled || tires.length === 0}
                                onChange={(value) => onChange(key, value?.id)}
                            />
                            {needsReview && (
                                <div className="mt-2 text-[11px] leading-5 text-red-700">
                                    {field.errors.length > 0 ? (
                                        field.errors.map((error, index) => (
                                            <p key={`${key}-error-${index}`}>
                                                {error}
                                            </p>
                                        ))
                                    ) : (
                                        <p>Review this tire selection.</p>
                                    )}
                                    {field.value && !selectedTire && (
                                        <p className="mt-1 break-all text-onSurface/60">
                                            Stored value: {String(field.value)}
                                        </p>
                                    )}
                                </div>
                            )}
                        </label>
                    );
                })}
            </div>

            {tires.length === 0 && (
                <p className="mt-3 text-xs text-onSurface/60">
                    No tires are available for this location.
                </p>
            )}
        </section>
    );
}
