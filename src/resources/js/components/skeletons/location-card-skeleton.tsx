import React from 'react';

export default function LocationCardSkeleton() {
    return (
        <div className="animate-pulse overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer">
            <div className="h-32 bg-surfaceContainerHigh"></div>
            <div className="p-4">
                <div className="mb-3 flex items-center">
                    <div className="mr-3 h-10 w-10 rounded-full bg-surfaceContainerHigh"></div>
                    <div className="h-5 w-3/4 rounded bg-surfaceContainerHigh"></div>
                </div>
                <div className="mb-2 h-4 w-full rounded bg-surfaceContainerHigh"></div>
                <div className="h-4 w-2/3 rounded bg-surfaceContainerHigh"></div>
            </div>
        </div>
    );
}
