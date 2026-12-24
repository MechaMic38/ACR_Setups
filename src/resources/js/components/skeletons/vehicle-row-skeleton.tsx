import React from 'react';

export default function VehicleRowSkeleton() {
    return (
        <div className="animate-pulse rounded-xl border border-surfaceContainerHigh bg-surface p-4">
            <div className="flex items-center space-x-4">
                <div className="h-12 w-12 rounded-lg bg-surfaceContainerHigh"></div>
                <div className="flex-1 space-y-2">
                    <div className="h-5 w-40 rounded bg-surfaceContainerHigh"></div>
                    <div className="h-4 w-32 rounded bg-surfaceContainerHigh"></div>
                </div>
                <div className="flex space-x-2">
                    <div className="h-8 w-8 rounded bg-surfaceContainerHigh"></div>
                    <div className="h-8 w-8 rounded bg-surfaceContainerHigh"></div>
                    <div className="h-8 w-8 rounded bg-surfaceContainerHigh"></div>
                    <div className="h-8 w-8 rounded bg-surfaceContainerHigh"></div>
                </div>
            </div>
        </div>
    );
}
