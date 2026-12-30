import { FiUser } from 'react-icons/fi';

import { User } from '@/types/catalog';

export interface SetupsUserHeroProps {
    user: User;
}

export default function SetupsUserHero({ user }: SetupsUserHeroProps) {
    return (
        <section className="relative isolate overflow-hidden border-b border-surfaceContainerHigh bg-surfaceContainer">
            {/* Background Effects */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {/* Main glow */}
                <div className="ambient-drift absolute -top-56 left-[10%] h-[500px] w-[700px] rounded-full bg-primary/20 blur-[120px]" />

                {/* Secondary glow */}
                <div className="ambient-drift-reverse absolute top-0 -right-40 h-[400px] w-[400px] rounded-full bg-secondary/15 blur-[120px]" />

                {/* Technical Grid */}
                <div className="welcome-grid absolute inset-0" />

                {/* Bottom Gradient */}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-surfaceContainer to-transparent" />
            </div>

            {/* Content */}
            <div className="relative mx-auto flex max-w-7xl flex-col-reverse items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 sm:py-14 lg:px-8">
                {/* User Information */}
                <div>
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold tracking-widest text-primary uppercase backdrop-blur-sm">
                        <FiUser />
                        Driver's Garage
                    </div>

                    <h1 className="text-3xl font-black tracking-tight text-onSurface sm:text-4xl lg:text-5xl">
                        {user.username}
                        <span className="text-primary">'s Setups</span>
                    </h1>

                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-onSurface/65 sm:text-base">
                        Explore the rally configurations shared by{' '}
                        {user.username}. Find inspiration and discover new ways
                        to tackle every stage.
                    </p>
                </div>

                {/* User Avatar */}
                <div className="relative shrink-0">
                    {/* Avatar Glow */}
                    <div className="ambient-pulse absolute -inset-5 rounded-full bg-primary/20 blur-2xl" />

                    {/* Avatar Frame */}
                    <div className="relative rounded-[2rem] border border-primary/30 bg-surfaceContainer/70 p-2 shadow-2xl shadow-primary/10 backdrop-blur-md">
                        <div className="rounded-[1.5rem] border border-white/10 p-1">
                            <img
                                className="h-20 w-20 rounded-[1.25rem] object-cover sm:h-24 sm:w-24"
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    user.username,
                                )}&background=CFBDFE&color=211F24`}
                                alt=""
                            />
                        </div>
                    </div>

                    {/* Decorative Accent */}
                    <div className="absolute -right-2 -bottom-2 h-5 w-5 rounded-full border-4 border-surfaceContainer bg-primary" />
                </div>
            </div>
        </section>
    );
}
