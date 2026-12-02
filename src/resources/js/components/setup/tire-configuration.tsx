import type { Tire, TirePosition } from "@/types";
import type { SetupConfigurationFormData } from "@/lib/setup-configuration";

const TIRE_POSITIONS: { key: TirePosition; label: string }[] = [
    { key: "FrontLeft", label: "Front left" },
    { key: "FrontRight", label: "Front right" },
    { key: "RearLeft", label: "Rear left" },
    { key: "RearRight", label: "Rear right" },
];

interface TireConfigurationProps {
    tires: Tire[];
    configuration: SetupConfigurationFormData;
    onChange: (position: TirePosition, tireId: string | undefined) => void;
}

export default function TireConfiguration({
    tires,
    configuration,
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
                    );

                    return (
                        <label key={key} className="block min-w-0">
                            <span className="mb-1.5 block text-xs font-semibold text-onSurface/75">
                                {label}
                            </span>
                            <select
                                value={configuration.tires[key] ?? ""}
                                onChange={(event) =>
                                    onChange(key, event.currentTarget.value || undefined)
                                }
                                disabled={tires.length === 0}
                                className="w-full min-w-0 rounded-lg border border-surfaceContainerHigh bg-surfaceContainer/45 px-3 py-2.5 text-sm text-onSurface outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="">Select a tire</option>
                                {tires.map((tire) => (
                                    <option key={tire.id} value={tire.id}>
                                        {tire.name}{tire.type ? ` · ${tire.type}` : ""}
                                    </option>
                                ))}
                            </select>
                            <span className="mt-1 block min-h-4 truncate text-[11px] text-onSurface/50">
                                {selectedTire?.type ?? (selectedTire ? selectedTire.name : "No tire selected")}
                            </span>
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
