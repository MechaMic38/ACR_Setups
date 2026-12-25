import type { ReactNode } from 'react';

interface CatalogHeroProps {
    eyebrow: string;
    title: string;
    description: string;
    icon: ReactNode;
    accent?: 'primary' | 'secondary' | 'tertiary';
}

const accentStyles = {
    primary: {
        eyebrow: 'border-primary/20 bg-primary/5 text-primary',
        icon: 'border-primary/20 bg-primary/10 text-primary',
        glow: 'bg-primary/20',
    },
    secondary: {
        eyebrow: 'border-secondary/20 bg-secondary/5 text-secondary',
        icon: 'border-secondary/20 bg-secondary/10 text-secondary',
        glow: 'bg-secondary/20',
    },
    tertiary: {
        eyebrow: 'border-tertiary/20 bg-tertiary/5 text-tertiary',
        icon: 'border-tertiary/20 bg-tertiary/10 text-tertiary',
        glow: 'bg-tertiary/20',
    },
} as const;

export default function CatalogHero({
    eyebrow,
    title,
    description,
    icon,
    accent = 'primary',
}: CatalogHeroProps) {
    const styles = accentStyles[accent];

    return (
        <section className="relative isolate overflow-hidden border-b border-surfaceContainerHigh bg-surfaceContainer">
            {/* Background Effects */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div
                    className={`ambient-drift absolute -top-52 left-[10%] h-[420px] w-[620px] rounded-full blur-[120px] ${styles.glow}`}
                />

                <div className="ambient-drift-reverse absolute top-12 -right-40 h-80 w-80 rounded-full bg-secondary/15 blur-[110px]" />

                <div className="welcome-grid absolute inset-0" />

                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-surfaceContainer to-transparent" />
            </div>

            {/* Content */}
            <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
                <div className="max-w-3xl">
                    <div
                        className={`mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tracking-widest uppercase backdrop-blur-sm ${styles.eyebrow}`}
                    >
                        {eyebrow}
                    </div>

                    <h1 className="text-4xl font-black tracking-tight text-onSurface sm:text-5xl">
                        {title}
                    </h1>

                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-onSurface/65 sm:text-lg">
                        {description}
                    </p>
                </div>

                {/* Decorative Icon */}
                <div
                    className={`relative hidden h-24 w-24 shrink-0 items-center justify-center rounded-[2rem] border backdrop-blur-md sm:flex ${styles.icon}`}
                    aria-hidden="true"
                >
                    <div className="absolute inset-2 rounded-[1.5rem] border border-current/10" />

                    <div className="relative text-5xl">{icon}</div>
                </div>
            </div>
        </section>
    );
}
