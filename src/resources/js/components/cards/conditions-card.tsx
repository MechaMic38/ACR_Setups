import { FiCloud, FiSettings } from 'react-icons/fi';

import { SURFACE_CONDITIONS_MAP } from '@/constants';

interface ConditionsCardProps {
    surfaceCondition: string;
}

export default function ConditionsCard({
    surfaceCondition,
}: ConditionsCardProps) {
    return (
        <div className="rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
            <h3 className="mb-4 flex items-center text-lg font-bold text-onSurface">
                <FiSettings className="mr-2 text-primary" />
                Conditions
            </h3>
            <div className="space-y-4">
                <div className="flex items-center">
                    <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-tertiary/10">
                        <FiCloud className="text-tertiary" />
                    </div>
                    <div>
                        <p className="text-sm text-onSurface/70">Surface</p>
                        <p className="font-medium text-onSurface capitalize">
                            {
                                SURFACE_CONDITIONS_MAP[
                                    surfaceCondition as keyof typeof SURFACE_CONDITIONS_MAP
                                ].text
                            }
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
