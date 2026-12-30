import { LiaCarSideSolid } from 'react-icons/lia';

import { Vehicle } from '@/types/catalog';

export interface VehicleHeroProps {
    vehicle: Vehicle;
}

export default function VehicleHero({ vehicle }: VehicleHeroProps) {
    return (
        <section className="relative isolate h-[320px] overflow-hidden bg-surfaceContainer sm:h-[360px]">
            {/* Background Image */}
            <img
                src={vehicle.imgPath}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Image Overlays */}
            <div className="absolute inset-0 bg-black/20" />

            <div className="absolute inset-0 bg-linear-to-r from-surfaceContainer/80 via-surfaceContainer/50 to-surfaceContainer/10" />

            <div className="absolute inset-0 bg-linear-to-t from-surfaceContainer/80 via-transparent to-surfaceContainer/10" />

            {/* Technical Grid */}
            <div className="welcome-grid absolute inset-0" />

            {/* Hero Content */}
            <div className="relative mx-auto flex h-full max-w-7xl items-end px-4 pb-8 sm:px-6 sm:pb-10 lg:px-8">
                <div className="max-w-4xl">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold tracking-widest text-primary uppercase backdrop-blur-md">
                        <LiaCarSideSolid className="text-base" />
                        Rally Vehicle
                    </div>

                    <h1 className="text-3xl leading-tight font-black tracking-tight text-onSurface sm:text-5xl">
                        {vehicle.name}
                    </h1>

                    {/* Vehicle Metadata */}
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        {/* Manufacturer */}
                        <div className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-surfaceContainer/75 px-4 py-2 backdrop-blur-md">
                            <img
                                src={vehicle.manufacturer.imgPath}
                                alt=""
                                className="h-7 w-7 object-contain"
                            />

                            <span className="text-sm font-medium text-onSurface">
                                {vehicle.manufacturer.name}
                            </span>
                        </div>

                        {/* Category */}
                        <div className="inline-flex items-center rounded-xl border border-white/10 bg-surfaceContainer/75 px-4 py-2 text-sm font-medium text-onSurface backdrop-blur-md">
                            {vehicle.category.name}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
