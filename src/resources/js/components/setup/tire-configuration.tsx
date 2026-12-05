import type { Tire, TirePosition } from "@/types";
import type { SetupConfigurationFormData } from "@/lib/setup-configuration";
import TireListbox from "../form/tire-list-box";

const TIRE_POSITIONS: { key: TirePosition; label: string }[] = [
    { key: "FrontLeft", label: "Front left" },
    { key: "FrontRight", label: "Front right" },
    { key: "RearLeft", label: "Rear left" },
    { key: "RearRight", label: "Rear right" },
];

interface TireConfigurationProps {
    tires: Tire[];
    configuration: SetupConfigurationFormData;
    disabled?: boolean,
    onChange: (position: TirePosition, tireId: string | undefined) => void;
}

export default function TireConfiguration({
    tires,
    configuration,
    disabled = false,
    onChange,
}: TireConfigurationProps) {
    return (
        <section className="rounded-2xl border border-surfaceContainerHigh bg-surface p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-sm font-bold text-onSurface">Tire configuration</h2>
                    <p className="mt-0.5 text-xs text-onSurface/55">
                        Changing a tire resets the dependent brake selections at that position.
                    </p>
                </div>
                <span className="shrink-0 rounded-full bg-surfaceContainer px-3 py-1 text-[11px] font-medium text-onSurface/60">
                    4 positions
                </span>
            </div>

            <div className="grid grid-cols-4 gap-3">
                {TIRE_POSITIONS.map(({ key, label }) => {
                    const selectedTire = tires.find(
                        (tire) => tire.id === configuration.tires[key],
                    ) || null;

                    return (
                        <label key={key} className="block min-w-0">
                            <span className="mb-1.5 block text-xs font-semibold text-onSurface/75">
                                {label}
                            </span>
                            <TireListbox
                                options={tires}
                                selectedOption={selectedTire}
                                placeholder="Select a tire"
                                disabled={disabled || tires.length === 0}
                                onChange={(value) =>
                                    onChange(key, value?.id)
                                }
                            />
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
