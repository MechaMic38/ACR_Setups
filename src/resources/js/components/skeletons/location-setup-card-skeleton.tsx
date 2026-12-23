import React from 'react';

export default function LocationSetupCardSkeleton() {
    return (
        <div className="animate-pulse rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-4">
            <div className="mb-4 h-48 rounded-lg bg-surfaceContainerHigh"></div>
            <div className="mb-3 h-6 w-3/4 rounded bg-surfaceContainerHigh"></div>
            <div className="mb-2 h-4 w-full rounded bg-surfaceContainerHigh"></div>
            <div className="mb-4 h-4 w-2/3 rounded bg-surfaceContainerHigh"></div>
            <div className="h-10 rounded-lg bg-surfaceContainerHigh"></div>
        </div>
    );
}
