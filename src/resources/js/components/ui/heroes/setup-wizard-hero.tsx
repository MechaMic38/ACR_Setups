import { FiCheck, FiMapPin } from 'react-icons/fi';

export const WIZARD_STEPS = [
    { number: '1', label: 'Location' },
    { number: '2', label: 'Vehicle' },
    { number: '3', label: 'Options' },
] as const;

export interface SetupWizardHeroProps {
    step: number;
    title: string;
    subTitle: string;
}

export default function SetupWizardHero({
    step,
    title,
    subTitle,
}: SetupWizardHeroProps) {
    return (
        <section className="relative isolate mb-10 w-full overflow-hidden rounded-3xl border border-surfaceContainerHigh/80 bg-linear-to-br from-primaryContainer/30 via-surfaceContainer/80 to-tertiaryContainer/25 px-6 py-8 shadow-lg sm:px-8 sm:py-10">
            {/* Ambient Background */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                <div className="welcome-grid absolute inset-0 opacity-40" />

                <div className="ambient-drift absolute -top-36 -right-24 h-80 w-80 rounded-full bg-primary/15 blur-3xl" />

                <div className="ambient-drift-reverse absolute -bottom-40 -left-24 h-80 w-80 rounded-full bg-tertiary/15 blur-3xl" />
            </div>

            <div className="relative z-10">
                {/* Heading */}
                <div className="mb-9 text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold tracking-widest text-primary uppercase backdrop-blur-md">
                        <FiMapPin className="h-3.5 w-3.5" />
                        Setup Builder · Step {step} of 3
                    </div>

                    <h1 className="mb-3 text-3xl font-bold tracking-tight text-onSurface sm:text-4xl">
                        {title}
                    </h1>

                    <p className="mx-auto max-w-xl text-sm leading-relaxed text-onSurface/65 sm:text-base">
                        {subTitle}
                    </p>
                </div>

                {/* Progress Steps */}
                <div className="relative mx-auto grid max-w-2xl grid-cols-3 items-start">
                    {/* Connecting Line */}
                    <div
                        aria-hidden="true"
                        className="absolute top-5 right-[16.6667%] left-[16.6667%] h-px bg-primary/50"
                    />

                    {WIZARD_STEPS.map((wizardStep, index) => {
                        const isCompleted = index + 1 < step;
                        const isCurrent = step === index + 1;

                        return (
                            <div
                                key={wizardStep.number}
                                className="relative z-10 flex min-w-0 flex-col items-center"
                                aria-current={isCurrent ? 'step' : undefined}
                            >
                                <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm font-bold transition-colors ${
                                        isCompleted || isCurrent
                                            ? 'border-primary/40 bg-primary text-onPrimary shadow-lg shadow-primary/20'
                                            : 'border-surfaceContainerHigh bg-surfaceContainer text-onSurface/45'
                                    }`}
                                >
                                    {isCompleted ? (
                                        <FiCheck className="h-5 w-5" />
                                    ) : (
                                        wizardStep.number
                                    )}
                                </div>

                                <span
                                    className={`mt-2 text-xs font-semibold sm:text-sm ${
                                        isCurrent
                                            ? 'text-primary'
                                            : isCompleted
                                              ? 'text-onSurface/80'
                                              : 'text-onSurface/45'
                                    }`}
                                >
                                    {wizardStep.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
