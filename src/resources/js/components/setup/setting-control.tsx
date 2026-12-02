import { useState, type ReactNode } from "react";
import type {
    BlueprintSetting,
    DefinitionSetting,
    SettingValue,
} from "@/types";

interface SettingControlProps {
    path: string;
    definition?: DefinitionSetting;
    blueprintSetting: BlueprintSetting;
    value: SettingValue | undefined;
    options?: string[];
    disabled?: boolean;
    onChange: (path: string, value: SettingValue) => void;
}

function getPrecision(step: number): number {
    const text = step.toString().toLowerCase();
    if (text.includes("e-")) {
        return Number(text.split("e-")[1]) || 0;
    }
    return text.split(".")[1]?.length ?? 0;
}

function Description({ text }: { text: string }) {
    const parts: React.ReactNode[] = [];
    const pattern = /<StyleBold>(.*?)<\/>/gs;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let index = 0;

    while ((match = pattern.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index));
        }
        parts.push(<strong key={`bold-${index}`}>{match[1]}</strong>);
        lastIndex = pattern.lastIndex;
        index += 1;
    }

    if (lastIndex < text.length) parts.push(text.slice(lastIndex));

    return <p className="whitespace-pre-line text-sm leading-6">{parts}</p>;
}

function SettingShell({
    title,
    unit,
    description,
    children,
}: {
    title: string;
    unit?: string | null;
    description?: string | null;
    children: ReactNode;
}) {
    const [showDescription, setShowDescription] = useState(false);

    return (
        <section className="rounded-xl border border-surfaceContainerHigh bg-surface p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <h4 className="font-medium text-onSurface">{title}</h4>
                    {description && (
                        <button
                            type="button"
                            onClick={() => setShowDescription((visible) => !visible)}
                            aria-label={`Toggle description for ${title}`}
                            aria-expanded={showDescription}
                            className="rounded-full p-1 text-onSurface/60 transition hover:bg-surfaceContainer hover:text-primary"
                        >
                            <InfoIcon />
                        </button>
                    )}
                </div>
                {unit && (
                    <span className="text-xs font-medium text-onSurface/60">{unit}</span>
                )}
            </div>

            {showDescription && description && (
                <div className="mb-4 rounded-lg bg-surfaceContainer/60 p-4 text-onSurface">
                    <Description text={description} />
                </div>
            )}

            {children}
        </section>
    );
}

function InfoIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-[18px] w-[18px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
        >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5m0-8h.01" strokeLinecap="round" />
        </svg>
    );
}

export default function SettingControl({
    path,
    definition,
    blueprintSetting,
    value,
    options = [],
    disabled = false,
    onChange,
}: SettingControlProps) {
    const title =
        definition?.name ||
        definition?.key ||
        path.split(".").at(-1) ||
        path;
    const description = definition?.description;

    if (
        blueprintSetting.type === "integer" ||
        blueprintSetting.type === "float"
    ) {
        const { min, max, step } = blueprintSetting.range;
        const precision = getPrecision(step);
        const numericValue =
            typeof value === "number" ? value : blueprintSetting.range.min;

        return (
            <SettingShell
                title={title}
                unit={definition?.unit}
                description={description}
            >
                <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-onSurface/60">
                        {min.toFixed(precision)}{definition?.unit ?? ""}
                    </span>
                    <output className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold tabular-nums text-primary">
                        {numericValue.toFixed(precision)}{definition?.unit ?? ""}
                    </output>
                    <span className="text-xs text-onSurface/60">
                        {max.toFixed(precision)}{definition?.unit ?? ""}
                    </span>
                </div>
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={numericValue}
                    disabled={disabled || min === max}
                    onChange={(event) =>
                        onChange(path, Number(event.currentTarget.value))
                    }
                    aria-label={title}
                    className="mt-3 w-full cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50"
                />
            </SettingShell>
        );
    }

    if (blueprintSetting.type === "boolean") {
        const booleanValue = typeof value === "boolean" ? value : false;

        return (
            <SettingShell title={title} description={description}>
                <label className="flex cursor-pointer items-center justify-between gap-4">
                    <span className="text-sm text-onSurface">
                        {booleanValue ? "Enabled" : "Disabled"}
                    </span>
                    <input
                        type="checkbox"
                        role="switch"
                        checked={booleanValue}
                        disabled={disabled}
                        onChange={(event) =>
                            onChange(path, event.currentTarget.checked)
                        }
                        aria-label={title}
                        className="peer sr-only"
                    />
                    <span className="relative h-6 w-11 rounded-full bg-surfaceContainerHigh transition peer-checked:bg-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:cursor-not-allowed peer-disabled:opacity-50 after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
                </label>
            </SettingShell>
        );
    }

    const selectedIndex = options.indexOf(String(value ?? ""));
    const safeIndex = selectedIndex >= 0 ? selectedIndex : 0;
    const hasOptions = options.length > 0;

    return (
        <SettingShell title={title} description={description}>
            {hasOptions ? (
                <>
                    <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-xs text-onSurface/60">
                            {options[0]}
                        </span>
                        <output className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                            {options[safeIndex]}
                        </output>
                        <span className="text-right text-xs text-onSurface/60">
                            {options[options.length - 1]}
                        </span>
                    </div>
                    <input
                        type="range"
                        min={0}
                        max={options.length - 1}
                        step={1}
                        value={safeIndex}
                        disabled={disabled || options.length === 1}
                        onChange={(event) => {
                            const nextIndex = Number(event.currentTarget.value);
                            const nextValue = options[nextIndex];
                            if (nextValue !== undefined) onChange(path, nextValue);
                        }}
                        aria-label={title}
                        className="w-full cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <div className="mt-2 flex justify-between text-[11px] text-onSurface/50">
                        <span>{options.length} available options</span>
                        <span>Order follows vehicle blueprint</span>
                    </div>
                </>
            ) : (
                <p className="text-sm text-onSurface/60">
                    {disabled
                        ? "Select the required tire or setting first."
                        : "No compatible options are available."}
                </p>
            )}
        </SettingShell>
    );
}
