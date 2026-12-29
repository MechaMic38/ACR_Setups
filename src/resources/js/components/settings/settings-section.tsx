import type { ReactNode } from 'react';


type SectionTone = 'primary' | 'secondary' | 'danger';

interface SettingsSectionProps {
    icon: ReactNode;
    title: string;
    description: string;
    tone?: SectionTone;
    children: ReactNode;
}

const sectionStyles: Record<SectionTone, string> = {
    primary: 'bg-primary/10 text-primary',
    secondary: 'bg-secondary/10 text-secondary',
    danger: 'bg-error/10 text-error',
};

export default function SettingsSection({
    icon,
    title,
    description,
    tone = 'primary',
    children,
}: SettingsSectionProps) {
    return (
        <section
            className={`rounded-2xl border bg-surfaceContainer p-5 shadow-sm shadow-black/5 sm:p-7 ${
                tone === 'danger'
                    ? 'border-error/20'
                    : 'border-surfaceContainerHigh'
            }`}
        >
            <div className="mb-6 flex items-start gap-4">
                <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${sectionStyles[tone]}`}
                >
                    {icon}
                </div>

                <div className="min-w-0">
                    <h2 className="text-lg font-bold text-onSurface sm:text-xl">
                        {title}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-onSurface/50">
                        {description}
                    </p>
                </div>
            </div>

            {children}
        </section>
    );
}
