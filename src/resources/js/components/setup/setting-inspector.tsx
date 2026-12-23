import type { DefinitionSetting, SettingValue } from '@/types';

import FormattedDescription from './formatted-description';

interface SettingInspectorProps {
    path: string | null;
    definition?: DefinitionSetting;
    value?: SettingValue;
}

export default function SettingInspector({
    path,
    definition,
    value,
}: SettingInspectorProps) {
    const title =
        definition?.name || definition?.key || path?.split('.').at(-1);
    const hierarchy = path?.split('.').slice(0, -1).join(' / ');

    return (
        <aside className="sticky top-5 flex max-h-[calc(100dvh-6.5rem)] min-h-[22rem] flex-col overflow-hidden rounded-2xl border border-surfaceContainerHigh bg-surface shadow-sm">
            <header className="border-b border-surfaceContainerHigh bg-surfaceContainer/55 px-5 py-4">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-onSurface/55 uppercase">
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
                    Setting inspector
                </div>
            </header>

            {path && definition ? (
                <div className="min-h-0 flex-1 overflow-y-auto p-5">
                    <p className="mb-2 text-xs font-medium text-primary">
                        {hierarchy}
                    </p>
                    <h2 className="text-xl leading-tight font-bold text-onSurface">
                        {title}
                    </h2>
                    {definition.unit && (
                        <span className="mt-2 inline-flex rounded-full bg-surfaceContainer px-2.5 py-1 text-xs font-medium text-onSurface/65">
                            Unit: {definition.unit}
                        </span>
                    )}
                    {value !== undefined && (
                        <div className="mt-5 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer/45 p-3">
                            <p className="text-[11px] font-semibold tracking-wide text-onSurface/50 uppercase">
                                Current value
                            </p>
                            <p className="mt-1 text-base font-semibold break-words text-onSurface tabular-nums">
                                {typeof value === 'boolean'
                                    ? value
                                        ? 'Enabled'
                                        : 'Disabled'
                                    : String(value)}
                                {definition.unit && typeof value === 'number'
                                    ? ` ${definition.unit}`
                                    : ''}
                            </p>
                        </div>
                    )}
                    <div className="mt-5 border-t border-surfaceContainerHigh pt-5">
                        <h3 className="mb-3 text-xs font-semibold tracking-wide text-onSurface/55 uppercase">
                            Description
                        </h3>
                        {definition.description ? (
                            <FormattedDescription
                                text={definition.description}
                                className="text-onSurface/80"
                            />
                        ) : (
                            <p className="text-sm leading-6 text-onSurface/55">
                                No description is available for this setting.
                            </p>
                        )}
                    </div>
                </div>
            ) : (
                <div className="flex flex-1 flex-col items-center justify-center px-8 py-12 text-center">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surfaceContainer text-onSurface/45">
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="h-6 w-6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                        >
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 11v5m0-8h.01" strokeLinecap="round" />
                        </svg>
                    </div>
                    <h2 className="font-semibold text-onSurface">
                        Explore the setup settings
                    </h2>
                    <p className="mt-2 max-w-xs text-sm leading-6 text-onSurface/60">
                        Hover over a setting, or focus one with your keyboard,
                        to see its description here.
                    </p>
                </div>
            )}
        </aside>
    );
}
