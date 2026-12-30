import { FiMapPin } from 'react-icons/fi';

import { Location } from '@/types/catalog';

import { SURFACE_TYPES_MAP } from '@/constants';

export interface LocationHeroProps {
    location: Location;
}

export default function LocationHero({ location }: LocationHeroProps) {
    return (
        <section className="relative isolate h-[320px] overflow-hidden bg-surfaceContainer sm:h-[360px]">
            {/* Background Image */}
            <img
                src={location.imgBgPath}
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
                {/* Floating Location Banner */}
                <div className="absolute top-5 right-4 z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-surfaceContainer/70 p-2 shadow-xl backdrop-blur-md sm:top-8 sm:right-8 sm:h-20 sm:w-20">
                    <img
                        src={location.imgBannerPath}
                        alt=""
                        className="h-full w-full object-contain"
                    />
                </div>

                <div className="max-w-4xl">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-secondary/20 bg-secondary/10 px-3 py-1.5 text-xs font-semibold tracking-widest text-secondary uppercase backdrop-blur-md">
                        <FiMapPin />
                        Rally Location
                    </div>

                    <h1 className="text-3xl leading-tight font-black tracking-tight text-onSurface sm:text-5xl">
                        {location.name}
                    </h1>

                    <p className="mt-3 line-clamp-2 max-w-3xl text-sm leading-relaxed text-onSurface/75 sm:text-base">
                        {location.description}
                    </p>

                    {/* Surface Type */}
                    <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-surfaceContainer/75 px-4 py-2 text-sm font-medium text-onSurface backdrop-blur-md">
                        {SURFACE_TYPES_MAP[location.surfaceType]?.icon}

                        {SURFACE_TYPES_MAP[location.surfaceType]?.text ||
                            location.surfaceType}
                    </div>
                </div>
            </div>
        </section>
    );
}
