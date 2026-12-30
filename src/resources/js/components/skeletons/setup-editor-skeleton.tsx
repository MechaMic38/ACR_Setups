export default function SetupEditorSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-5 min-[1600px]:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)] min-[1600px]:items-start">
            {/* Setup Editor Skeleton */}
            <div className="order-2 space-y-5 rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45 p-5 min-[1600px]:order-1">
                <div className="h-8 w-1/3 animate-pulse rounded bg-surfaceContainerHigh" />

                {[0, 1, 2].map((item) => (
                    <div
                        key={item}
                        className="h-40 animate-pulse rounded-xl bg-surfaceContainerHigh"
                    />
                ))}
            </div>

            {/* Supporting Panels Skeleton */}
            <div className="order-1 grid min-w-0 grid-cols-1 gap-5 min-[1300px]:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)] min-[1600px]:order-2 min-[1600px]:grid-cols-1">
                {/* Tires */}
                <div className="h-[32rem] animate-pulse rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45" />

                {/* Settings Inspector */}
                <div className="hidden h-80 animate-pulse rounded-2xl border border-surfaceContainerHigh bg-surfaceContainer/45 min-[768px]:block" />
            </div>
        </div>
    );
}
