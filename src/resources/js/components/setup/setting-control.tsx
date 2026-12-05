import type { ReactNode } from "react";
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
    readOnly?: boolean;
    isActive?: boolean;
    onChange: (path: string, value: SettingValue) => void;
    onFocusSetting: (path: string) => void;
}

function getPrecision(step: number): number {
    const text = step.toString().toLowerCase();
    if (text.includes("e-")) {
        return Number(text.split("e-")[1]) || 0;
    }
    return text.split(".")[1]?.length ?? 0;
}

function InfoIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
        >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5m0-8h.01" strokeLinecap="round" />
        </svg>
    );
}

function SettingShell({
    path,
    title,
    unit,
    isActive,
    onFocusSetting,
    children,
}: {
    path: string;
    title: string;
    unit?: string | null;
    isActive: boolean;
    onFocusSetting: (path: string) => void;
    children: ReactNode;
}) {
    return (
        <div
            onPointerEnter={() => onFocusSetting(path)}
            onFocusCapture={() => onFocusSetting(path)}
            className={`min-w-0 rounded-xl border px-3 py-3 transition-colors ${
                isActive
                    ? "border-primary/45 bg-primary/5 shadow-sm"
                    : "border-surfaceContainerHigh/80 bg-surface hover:border-primary/25 hover:bg-surfaceContainer/55"
            }`}
        >
            <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                    <h4 className="truncate text-sm font-semibold text-onSurface">
                        {title}
                    </h4>
                    <button
                        type="button"
                        onClick={() => onFocusSetting(path)}
                        aria-label={`Show information for ${title}`}
                        className={`shrink-0 rounded-full p-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                            isActive
                                ? "text-primary"
                                : "text-onSurface/45 hover:bg-surfaceContainer hover:text-primary"
                        }`}
                    >
                        <InfoIcon />
                    </button>
                </div>
                {unit && (
                    <span className="shrink-0 text-[11px] font-medium text-onSurface/55">
                        {unit}
                    </span>
                )}
            </div>
            {children}
        </div>
    );
}

export default function SettingControl({
    path,
    definition,
    blueprintSetting,
    value,
    options = [],
    disabled = false,
    readOnly = false,
    isActive = false,
    onChange,
    onFocusSetting,
}: SettingControlProps) {
    const title =
        definition?.name ||
        definition?.key ||
        path.split(".").at(-1) ||
        path;

    if (
        blueprintSetting.type === "integer" ||
        blueprintSetting.type === "float"
    ) {
        const { min, max, step } = blueprintSetting.range;
        const precision = getPrecision(step);
        const numericValue =
            typeof value === "number" ? value : blueprintSetting.range.min;
        const format = (number: number) => number.toFixed(precision);
        const formattedUnit = definition?.unit ?? "";

        return (
            <SettingShell
                path={path}
                title={title}
                unit={definition?.unit}
                isActive={isActive}
                onFocusSetting={onFocusSetting}
            >
                <div className="flex items-center justify-between gap-2 text-xs text-onSurface/55">
                    <span className="tabular-nums">{format(min)}{formattedUnit}</span>
                    <output className="rounded-lg bg-primary/10 px-2.5 py-1 text-sm font-bold tabular-nums text-primary">
                        {format(numericValue)}{formattedUnit}
                    </output>
                    <span className="tabular-nums">{format(max)}{formattedUnit}</span>
                </div>
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={numericValue}
                    disabled={readOnly || disabled || min === max}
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
        const booleanValue =
            typeof value === "boolean"
                ? value
                : blueprintSetting.options[0] ?? false;

        return (
            <SettingShell
                path={path}
                title={title}
                unit={definition?.unit}
                isActive={isActive}
                onFocusSetting={onFocusSetting}
            >
                <label className="flex cursor-pointer items-center justify-between gap-3">
                    <span className="text-xs font-medium text-onSurface/65">
                        {booleanValue ? "Enabled" : "Disabled"}
                    </span>
                    <span className="relative inline-flex">
                        <input
                            type="checkbox"
                            role="switch"
                            checked={booleanValue}
                            disabled={readOnly || disabled}
                            onChange={(event) =>
                                onChange(path, event.currentTarget.checked)
                            }
                            aria-label={title}
                            className="peer sr-only"
                        />
                        <span className="relative h-6 w-11 rounded-full bg-surfaceContainerHigh transition peer-checked:bg-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:cursor-not-allowed peer-disabled:opacity-50 after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
                    </span>
                </label>
            </SettingShell>
        );
    }

    const selectedIndex = options.indexOf(String(value ?? ""));
    const safeIndex = selectedIndex >= 0 ? selectedIndex : 0;
    const hasOptions = options.length > 0;
    const selectedOption = hasOptions ? options[safeIndex] : undefined;

    return (
        <SettingShell
            path={path}
            title={title}
            unit={definition?.unit}
            isActive={isActive}
            onFocusSetting={onFocusSetting}
        >
            {hasOptions ? (
                <>
                    <output className="block min-h-9 wrap-break-words rounded-lg bg-primary/10 px-2.5 py-2 text-center text-sm font-bold text-primary">
                        {selectedOption}
                    </output>
                    <input
                        type="range"
                        min={0}
                        max={options.length - 1}
                        step={1}
                        value={safeIndex}
                        disabled={readOnly || disabled || options.length === 1}
                        onChange={(event) => {
                            const nextIndex = Number(event.currentTarget.value);
                            const nextValue = options[nextIndex];
                            if (nextValue !== undefined) onChange(path, nextValue);
                        }}
                        aria-label={title}
                        className="mt-3 w-full cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <div className="mt-1 flex justify-between gap-2 text-[10px] text-onSurface/50">
                        <span className="min-w-0 truncate">{options[0]}</span>
                        <span className="shrink-0">{options.length} options</span>
                        <span className="min-w-0 truncate text-right">
                            {options[options.length - 1]}
                        </span>
                    </div>
                </>
            ) : (
                <p className="rounded-lg bg-surfaceContainer/70 px-3 py-2 text-xs leading-5 text-onSurface/60">
                    {disabled
                        ? "Select the required tire or setting first."
                        : "No compatible options are available."}
                </p>
            )}
        </SettingShell>
    );
}
