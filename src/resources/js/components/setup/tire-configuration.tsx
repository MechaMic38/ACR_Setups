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
        <section className="rounded-xl border border-surfaceContainerHigh bg-surface p-5">
            <div className="mb-4">
                <h2 className="font-semibold text-onSurface">Tire selection</h2>
                <p className="mt-1 text-sm text-onSurface/65">
                    Choose a tire independently for each wheel position. Changing
                    a tire resets the compatible brake component selections at
                    that position.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {TIRE_POSITIONS.map(({ key, label }) => (
                    <label key={key} className="block">
                        <span className="mb-2 block text-sm font-medium text-onSurface">
                            {label}
                        </span>
                        <select
                            value={configuration.tires[key] ?? ""}
                            onChange={(event) =>
                                onChange(key, event.currentTarget.value || undefined)
                            }
                            disabled={tires.length === 0}
                            className="w-full rounded-lg border border-surfaceContainerHigh bg-surface px-3 py-2.5 text-sm text-onSurface outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="">Select a tire</option>
                            {tires.map((tire) => (
                                <option key={tire.id} value={tire.id}>
                                    {tire.name}{tire.type ? ` · ${tire.type}` : ""}
                                </option>
                            ))}
                        </select>
                        {configuration.tires[key] && (
                            <span className="mt-1 block text-xs text-onSurface/55">
                                {tires.find((tire) => tire.id === configuration.tires[key])?.description}
                            </span>
                        )}
                    </label>
                ))}
            </div>

            {tires.length === 0 && (
                <p className="mt-3 text-sm text-onSurface/60">
                    No tires are available for this location.
                </p>
            )}
        </section>
    );
}
