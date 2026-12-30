import type { ReactNode } from 'react';

import type { SettingValue } from '@/types/setup';
import type { BlueprintSetting } from '@/types/setup-blueprint';
import type { DefinitionSetting } from '@/types/setup-definition';
import type {
    SetupRevisionFieldAnalysis,
    SetupRevisionStatus,
} from '@/types/setup-revision';

import InputSlider from '../form/input-slider';

interface SettingControlProps {
    path: string;
    definition?: DefinitionSetting;
    blueprintSetting: BlueprintSetting;
    value: SettingValue | undefined;
    options?: string[];
    disabled?: boolean;
    readOnly?: boolean;
    isActive?: boolean;
    revisionField?: SetupRevisionFieldAnalysis;
    onChange: (path: string, value: SettingValue) => void;
    onFocusSetting: (path: string) => void;
}

function getPrecision(step: number): number {
    const text = step.toString().toLowerCase();
    if (text.includes('e-')) {
        return Number(text.split('e-')[1]) || 0;
    }
    return text.split('.')[1]?.length ?? 0;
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

function getStatusLabel(status: SetupRevisionStatus): string {
    switch (status) {
        case 'new':
            return 'New';
        case 'incompatible':
            return 'Incompatible';
        case 'removed':
            return 'Removed';
        case 'missing':
            return 'Missing';
        default:
            return 'Compatible';
    }
}

function getStatusClassName(status: SetupRevisionStatus): string {
    switch (status) {
        case 'new':
            return 'bg-new/10 text-new';
        case 'incompatible':
        case 'missing':
            return 'bg-tertiary/10 text-tertiary';
        case 'removed':
            return 'bg-warning/10 text-warning';
        default:
            return 'bg-success/10 text-success';
    }
}

function SettingShell({
    path,
    title,
    unit,
    isActive,
    onFocusSetting,
    revisionField,
    children,
}: {
    path: string;
    title: string;
    unit?: string | null;
    isActive: boolean;
    onFocusSetting: (path: string) => void;
    revisionField?: SetupRevisionFieldAnalysis;
    children: ReactNode;
}) {
    const needsReview =
        revisionField !== undefined && revisionField.status !== 'compatible';

    // Revision status styling
    const revisionStyle = (() => {
        if (!needsReview || !revisionField) return null;

        switch (revisionField.status) {
            case 'new':
                return {
                    border: 'border-new/55',
                    overlay: 'bg-new/4',
                };

            case 'incompatible':
            case 'missing':
                return {
                    border: 'border-tertiary/55',
                    overlay: 'bg-tertiary/4',
                };

            case 'removed':
                return {
                    border: 'border-warning/55',
                    overlay: 'bg-warning/4',
                };

            default:
                return null;
        }
    })();

    // Border styling
    const borderClassName =
        revisionStyle?.border ??
        (isActive
            ? 'border-primary/45'
            : 'border-surfaceContainerHigh/80 group-hover:border-primary/25');

    // Overlay styling
    const overlayClassName =
        revisionStyle?.overlay ??
        (isActive ? 'bg-primary/4' : 'bg-transparent group-hover:bg-primary/4');

    return (
        <div
            onPointerEnter={() => onFocusSetting(path)}
            onFocusCapture={() => onFocusSetting(path)}
            className={`group relative isolate min-w-0 rounded-xl border bg-surface px-3 py-3 transition-all duration-200 ${borderClassName} ${
                needsReview || isActive ? 'shadow-sm' : ''
            }`}
        >
            {/* Status Overlay */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-px rounded-[11px] transition-colors duration-200 ${overlayClassName}`}
            />

            {/* Card Content */}
            <div className="relative">
                <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                        <h4 className="truncate text-sm font-semibold text-onSurface">
                            {title}
                        </h4>
                        {unit && (
                            <span className="shrink-0 text-[10px] font-medium text-onSurface/45">
                                {unit}
                            </span>
                        )}
                        <span
                            className={`shrink-0 rounded-full p-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                                isActive
                                    ? 'text-primary'
                                    : 'text-onSurface/45 hover:bg-surfaceContainer hover:text-primary'
                            }`}
                        >
                            <InfoIcon />
                        </span>
                    </div>
                    {needsReview && (
                        <span
                            className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${getStatusClassName(revisionField.status)}`}
                        >
                            {getStatusLabel(revisionField.status)}
                        </span>
                    )}
                </div>

                {children}

                {revisionField?.status === 'new' && (
                    <p className="mt-3 rounded-lg bg-new/5 px-2.5 py-2 text-xs leading-5 text-new">
                        This setting was introduced in the current version.
                        Review its initial value.
                    </p>
                )}

                {revisionField?.status === 'incompatible' &&
                    revisionField.errors.length > 0 && (
                        <div className="mt-3 rounded-lg bg-tertiary/5 px-2.5 py-2 text-xs leading-5 text-tertiary">
                            {revisionField.errors.map((error, index) => (
                                <p key={`${path}-error-${index}`}>{error}</p>
                            ))}
                        </div>
                    )}

                {revisionField?.status === 'missing' && (
                    <p className="mt-3 rounded-lg bg-tertiary/5 px-2.5 py-2 text-xs leading-5 text-tertiary">
                        This setting has no configured value.
                    </p>
                )}
            </div>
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
    revisionField,
    onChange,
    onFocusSetting,
}: SettingControlProps) {
    const title =
        definition?.name || definition?.key || path.split('.').at(-1) || path;

    if (
        blueprintSetting.type === 'integer' ||
        blueprintSetting.type === 'float'
    ) {
        const { min, max, step } = blueprintSetting.range;
        const precision = getPrecision(step);
        const numericValue =
            typeof value === 'number' ? value : blueprintSetting.range.min;
        // Keep the original value visible, but start the range thumb at a
        // valid point whenever the stored value cannot be represented by this
        // control. This lets the user immediately choose any valid value.
        const storedValueFitsControl =
            typeof value === 'number' &&
            Number.isFinite(value) &&
            value >= min &&
            value <= max &&
            (blueprintSetting.type !== 'integer' || Number.isInteger(value));
        const sliderValue = storedValueFitsControl ? numericValue : min;
        const format = (number: number) => number.toFixed(precision);
        const formattedUnit = definition?.unit ?? '';

        return (
            <SettingShell
                path={path}
                title={title}
                unit={definition?.unit}
                isActive={isActive}
                onFocusSetting={onFocusSetting}
                revisionField={revisionField}
            >
                <div className="flex items-center justify-between gap-2 text-xs text-onSurface/55">
                    <span className="tabular-nums">
                        {format(min)} {formattedUnit}
                    </span>
                    <output className="rounded-lg bg-primary/10 px-2.5 py-1 text-sm font-bold text-primary tabular-nums">
                        {format(numericValue)} {formattedUnit}
                    </output>
                    <span className="tabular-nums">
                        {format(max)} {formattedUnit}
                    </span>
                </div>
                <InputSlider
                    min={min}
                    max={max}
                    step={step}
                    value={sliderValue}
                    disabled={readOnly || disabled || min === max}
                    onChange={(event) =>
                        onChange(path, Number(event.currentTarget.value))
                    }
                    aria-label={title}
                    className="mt-4 w-full"
                />
                {revisionField?.status === 'incompatible' &&
                    !storedValueFitsControl && (
                        <button
                            type="button"
                            onClick={() => onChange(path, min)}
                            className="mt-3 text-xs font-semibold text-primary underline-offset-2 hover:underline"
                        >
                            Use minimum ({format(min)} {formattedUnit})
                        </button>
                    )}
            </SettingShell>
        );
    }

    if (blueprintSetting.type === 'boolean') {
        const booleanValue =
            typeof value === 'boolean'
                ? value
                : (blueprintSetting.options[0] ?? false);

        return (
            <SettingShell
                path={path}
                title={title}
                unit={definition?.unit}
                isActive={isActive}
                onFocusSetting={onFocusSetting}
                revisionField={revisionField}
            >
                <label className="flex cursor-pointer items-center justify-between gap-3">
                    <span className="text-xs font-medium text-onSurface/65">
                        {booleanValue ? 'Enabled' : 'Disabled'}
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
                        <span className="relative h-6 w-11 rounded-full bg-surfaceContainerHigh transition peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:cursor-not-allowed peer-disabled:opacity-75 after:absolute after:top-1 after:left-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
                    </span>
                </label>
                {revisionField?.status === 'incompatible' &&
                    typeof value !== 'boolean' && (
                        <button
                            type="button"
                            onClick={() => onChange(path, booleanValue)}
                            className="mt-3 text-xs font-semibold text-primary underline-offset-2 hover:underline"
                        >
                            Apply displayed value
                        </button>
                    )}
            </SettingShell>
        );
    }

    const selectedIndex = options.indexOf(String(value ?? ''));
    const safeIndex = selectedIndex >= 0 ? selectedIndex : 0;
    const hasOptions = options.length > 0;
    const selectedOption = hasOptions ? options[safeIndex] : undefined;
    const storedValueUnavailable =
        revisionField?.status === 'incompatible' && selectedIndex < 0;

    return (
        <SettingShell
            path={path}
            title={title}
            unit={definition?.unit}
            isActive={isActive}
            onFocusSetting={onFocusSetting}
            revisionField={revisionField}
        >
            {hasOptions ? (
                <>
                    <output className="wrap-break-words block min-h-9 rounded-lg bg-primary/10 px-2.5 py-2 text-center text-sm font-bold text-primary">
                        {selectedOption}
                    </output>
                    <InputSlider
                        min={0}
                        max={options.length - 1}
                        step={1}
                        value={safeIndex}
                        disabled={readOnly || disabled || options.length === 1}
                        onChange={(event) => {
                            const nextIndex = Number(event.currentTarget.value);
                            const nextValue = options[nextIndex];
                            if (nextValue !== undefined)
                                onChange(path, nextValue);
                        }}
                        aria-label={title}
                        className="mt-4 w-full"
                    />
                    <div className="mt-1 flex justify-between gap-2 text-[10px] text-onSurface/50">
                        <span className="min-w-0 truncate">{options[0]}</span>
                        <span className="shrink-0">
                            {options.length} options
                        </span>
                        <span className="min-w-0 truncate text-right">
                            {options[options.length - 1]}
                        </span>
                    </div>
                    {storedValueUnavailable &&
                        revisionField?.status === 'incompatible' && (
                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs leading-5 text-tertiary">
                                <span>
                                    Stored value “{String(value)}” is no longer
                                    available.
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (selectedOption !== undefined)
                                            onChange(path, selectedOption);
                                    }}
                                    className="font-semibold text-primary underline-offset-2 hover:underline"
                                >
                                    Use {selectedOption}
                                </button>
                            </div>
                        )}
                </>
            ) : (
                <p className="rounded-lg bg-surfaceContainer/70 px-3 py-2 text-xs leading-5 text-onSurface/60">
                    {disabled
                        ? 'Select the required tire or setting first.'
                        : 'No compatible options are available.'}
                </p>
            )}
        </SettingShell>
    );
}
