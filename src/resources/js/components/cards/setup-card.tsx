import * as webSetupRoutes from "@/routes/setups";
import * as webUserSetupRoutes from "@/routes/users/setups";
import { SURFACE_CONDITIONS_MAP } from "@/constants";
import { Setup } from "@/types";
import { Link } from "@inertiajs/react";
import { FiChevronRight } from "react-icons/fi";
import { BsWrenchAdjustable } from "react-icons/bs";

interface SetupCardProps {
    setup: Setup;
    image?: "vehicle" | "location";
    hideVehicle?: boolean;
    hideLocation?: boolean;
    primaryAction?: {
        label: string,
        href: string,
        tone?: "primary" | "warning"
    }
}

export default function SetupCard({
    setup,
    image = "vehicle",
    hideVehicle = false,
    hideLocation = false,
    primaryAction,
}: SetupCardProps) {
    return (
        <div className="bg-surfaceContainer rounded-xl border border-surfaceContainerHigh overflow-hidden hover:shadow-lg transition-all duration-200 hover:border-primary/30 group">
            {/* Vehicle Image */}
            <div className="h-48 relative overflow-hidden bg-surfaceContainerHigh">
                <img
                    src={
                        image === "vehicle"
                            ? setup.vehicle.imgPath
                            : setup.location.imgBgPath
                    }
                    alt={
                        image === "vehicle"
                            ? setup.vehicle.name
                            : setup.location.name
                    }
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3 flex flex-col gap-3">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-surfaceContainer/90 text-xs font-medium text-onSurface backdrop-blur-sm">
                        {
                            SURFACE_CONDITIONS_MAP[
                                setup.surfaceCondition as keyof typeof SURFACE_CONDITIONS_MAP
                            ]?.icon
                        }
                        <span className="ml-1" />
                        {
                            SURFACE_CONDITIONS_MAP[
                                setup.surfaceCondition as keyof typeof SURFACE_CONDITIONS_MAP
                            ]?.text
                        }
                    </span>
                </div>
            </div>

            {/* Setup Details */}
            <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                    <Link
                        href={webUserSetupRoutes.index.url(setup.user.id)}
                        className="flex items-center"
                    >
                        <img
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                                setup.user.username
                            )}&background=CFBDFE&color=211F24`}
                            alt={setup.user.username}
                            className="h-8 w-8 rounded-full mr-3 border-2 border-surfaceContainerHigh"
                        />
                        <span className="text-sm font-medium text-onSurface">
                            {setup.user.username}
                        </span>
                    </Link>
                    <span className="text-xs text-onSurface/70">
                        {new Date(setup.createdAt).toLocaleDateString()}
                    </span>
                </div>

                {!hideVehicle && (
                    <div className="flex items-center mb-4">
                        {/* Manufacturer Logo */}
                        <div className="shrink-0">
                            <img
                                src={setup.vehicle.manufacturer.imgPath}
                                alt={setup.vehicle.manufacturer.name}
                                className="h-12 w-12 object-contain"
                            />
                        </div>
                        {/* Vertical divider */}
                        <div className="w-px h-12 border border-tertiaryContainer mx-3" />
                        {/* Manufacturer Name and Vehicle Name */}
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-onSurface/70 truncate">
                                {setup.vehicle.manufacturer.name}
                            </p>
                            <h3 className="text-lg font-bold text-onSurface truncate">
                                {setup.vehicle.name}
                            </h3>
                        </div>
                    </div>
                )}

                {!hideLocation && (
                    <div className="flex items-center mb-4">
                        {/* Location Logo */}
                        <div className="shrink-0">
                            <img
                                src={setup.location.imgBannerPath}
                                alt={setup.location.name}
                                className="h-12 w-12 object-contain"
                            />
                        </div>
                        {/* Vertical divider */}
                        <div className="w-px h-12 border border-tertiaryContainer mx-3" />
                        {/* Location Name */}
                        <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-bold text-onSurface truncate">
                                {setup.location.name}
                            </h3>
                        </div>
                    </div>
                )}

                <div className="flex flex-col gap-2">
                    {primaryAction && (
                        <Link
                            href={primaryAction.href}
                            className={`
                                w-full flex items-center justify-center gap-2
                                px-4 py-3 rounded-xl font-medium
                                transition-colors duration-200
                                ${
                                    primaryAction.tone === "warning"
                                        ? "bg-amber-500/10 border border-amber-500/30 text-amber-500 hover:bg-amber-500/20"
                                        : "bg-primary text-surfaceContainer hover:bg-primary-600"
                                }
                            `}
                        >
                            {primaryAction.tone === "warning" && (
                                <BsWrenchAdjustable size={17} />
                            )}

                            {primaryAction.label}

                            <FiChevronRight />
                        </Link>
                    )}

                    <Link
                        href={webSetupRoutes.show(setup.id)}
                        className={`
                            w-full flex items-center justify-center px-4 py-3
                            rounded-xl font-medium transition-colors duration-200
                            ${
                                primaryAction
                                    ? "bg-surface border border-surfaceContainerHigh text-onSurface/70 hover:text-onSurface hover:border-primary/30"
                                    : "bg-primary text-surfaceContainer hover:bg-primary-600"
                            }
                        `}
                    >
                        View Setup Details
                        <FiChevronRight className="ml-2" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
