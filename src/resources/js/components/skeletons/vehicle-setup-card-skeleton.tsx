import React from 'react';

export default function VehicleSetupCardSkeleton() {
    return (
        <div className="animate-pulse overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer">
            <div className="h-48 bg-surfaceContainerHigh"></div>
            <div className="p-6">
                <div className="mb-4 flex items-center">
                    <div className="mr-3 h-10 w-10 rounded-full bg-surfaceContainerHigh"></div>
                    <div className="flex-1">
                        <div className="mb-2 h-5 w-3/4 rounded bg-surfaceContainerHigh"></div>
                        <div className="h-4 w-1/2 rounded bg-surfaceContainerHigh"></div>
                    </div>
                </div>
                <div className="h-10 rounded-lg bg-surfaceContainerHigh"></div>
            </div>
        </div>
    );
}
