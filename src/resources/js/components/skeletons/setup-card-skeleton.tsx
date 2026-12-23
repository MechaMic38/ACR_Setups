import React from 'react';

export default function SetupCardSkeleton() {
    return (
        <div className="animate-pulse overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer">
            <div className="h-48 bg-surfaceContainerHigh"></div>
            <div className="p-4">
                <div className="mb-3 h-6 w-3/4 rounded bg-surfaceContainerHigh"></div>
                <div className="mb-2 h-4 w-full rounded bg-surfaceContainerHigh"></div>
                <div className="mb-4 h-4 w-2/3 rounded bg-surfaceContainerHigh"></div>
                <div className="h-10 rounded-lg bg-surfaceContainerHigh"></div>
            </div>
        </div>
    );
}
