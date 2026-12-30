import { FiSettings } from 'react-icons/fi';
import { JSX } from 'react/jsx-runtime';

export interface SettingsHeroProps {
    title: string;
    description: string;
    icon: JSX.Element;
}

export default function SettingsHero({
    title,
    description,
    icon,
}: SettingsHeroProps) {
    return (
        <header className="relative isolate overflow-hidden rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer">
            {/* Background Effects */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="ambient-drift absolute -top-40 -left-20 h-80 w-96 rounded-full bg-primary/20 blur-[100px]" />

                <div className="ambient-drift-reverse absolute -right-32 -bottom-40 h-80 w-80 rounded-full bg-secondary/15 blur-[100px]" />

                <div className="welcome-grid absolute inset-0" />
            </div>

            {/* Content */}
            <div className="relative flex items-center justify-between gap-6 p-6 sm:p-8">
                <div>
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold tracking-widest text-primary uppercase backdrop-blur-sm">
                        <FiSettings />
                        Account Settings
                    </div>

                    <h1 className="text-3xl font-black tracking-tight text-onSurface sm:text-4xl">
                        {title}{' '}
                        <span className="welcome-title-gradient bg-gradient-to-r from-primary via-secondary to-tertiary bg-clip-text text-transparent">
                            Settings
                        </span>
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-onSurface/65 sm:text-base">
                        {description}
                    </p>
                </div>

                {/* Decorative Icon */}
                <div className="relative hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary backdrop-blur-md sm:flex">
                    <div className="absolute inset-2 rounded-xl border border-primary/10" />
                    {icon}
                </div>
            </div>
        </header>
    );
}
