import { TirePosition } from '@/types/setup-blueprint';
import { SetupRevisionFieldAnalysis } from '@/types/setup-revision';

interface VehicleDiagramProps {
    activePosition: TirePosition | null;
    revisionAnalysis?: Partial<
        Record<TirePosition, SetupRevisionFieldAnalysis>
    >;
    errors: Record<string, string>;
}

const WHEELS: {
    key: TirePosition;
    x: number;
    y: number;
}[] = [
    { key: 'FrontLeft', x: 17, y: 100 },
    { key: 'FrontRight', x: 195, y: 100 },
    { key: 'RearLeft', x: 17, y: 320 },
    { key: 'RearRight', x: 195, y: 320 },
];

export default function VehicleDiagram({
    activePosition,
    revisionAnalysis,
    errors,
}: VehicleDiagramProps) {
    return (
        <div className="relative flex h-full flex-col items-center justify-center">
            {/* Front Indicator */}
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-primary uppercase">
                Front
                <span aria-hidden="true">↑</span>
            </div>

            <svg
                viewBox="0 0 260 500"
                className="h-[120px] w-auto drop-shadow-[0_15px_25px_rgba(0,0,0,0.3)] sm:h-[160px] lg:h-[200px]"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient
                        id="vehicle-body"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                    >
                        <stop offset="0%" stopColor="#494253" />
                        <stop offset="100%" stopColor="#211D29" />
                    </linearGradient>

                    <linearGradient
                        id="vehicle-glass"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop offset="0%" stopColor="#9282A7" />
                        <stop offset="100%" stopColor="#383140" />
                    </linearGradient>
                </defs>

                {/* Vehicle Shadow */}
                <ellipse
                    cx="130"
                    cy="255"
                    rx="105"
                    ry="225"
                    fill="#000000"
                    opacity="0.2"
                />

                {/* Wheels */}
                {WHEELS.map(({ key, x, y }) => {
                    const isActive = activePosition === key;

                    const needsReview =
                        revisionAnalysis?.[key]?.status !== undefined &&
                        revisionAnalysis[key]?.status !== 'compatible';

                    const hasError =
                        errors?.['configuration.tires'] !== undefined ||
                        errors?.[`tires.${key}`] !== undefined;

                    // Validation errors take priority over revision warnings.
                    const accent = hasError
                        ? '#FB7185'
                        : needsReview
                          ? '#E5B75A'
                          : '#CFBDFE';

                    const tireFill = hasError
                        ? isActive
                            ? '#552B35'
                            : '#29181E'
                        : needsReview
                          ? isActive
                              ? '#4A3920'
                              : '#29231D'
                          : isActive
                            ? '#514365'
                            : '#141218';

                    const treadColor = hasError
                        ? '#A95F6B'
                        : needsReview
                          ? isActive
                              ? '#C5A66A'
                              : '#8F7547'
                          : isActive
                            ? '#BBA9DC'
                            : '#655B72';

                    const indicatorColor = hasError
                        ? '#FB7185'
                        : needsReview
                          ? '#E5B75A'
                          : isActive
                            ? '#CFBDFE'
                            : '#766B88';

                    return (
                        <g key={key}>
                            {/* Selection Glow */}
                            {(isActive || hasError) && (
                                <rect
                                    x={x - 6}
                                    y={y - 6}
                                    width="60"
                                    height="104"
                                    rx="18"
                                    fill={accent}
                                    opacity="0.2"
                                />
                            )}

                            {/* Tire */}
                            <rect
                                x={x}
                                y={y}
                                width="48"
                                height="92"
                                rx="13"
                                fill={tireFill}
                                stroke={
                                    isActive || needsReview || hasError
                                        ? accent
                                        : '#766B88'
                                }
                                strokeWidth={isActive ? 3 : 2}
                            />

                            {/* Tread */}
                            <g
                                stroke={treadColor}
                                strokeWidth="2"
                                opacity="0.85"
                            >
                                {[0, 1, 2, 3].map((line) => (
                                    <path
                                        key={line}
                                        d={`M${x + 5} ${y + 18 + line * 18} h38`}
                                    />
                                ))}
                            </g>

                            {/* Position Indicator */}
                            <circle
                                cx={x + 24}
                                cy={y + 10}
                                r="4"
                                fill={indicatorColor}
                            />

                            {/* Active Outline */}
                            {isActive && (
                                <rect
                                    x={x + 2}
                                    y={y + 2}
                                    width="44"
                                    height="88"
                                    rx="11"
                                    stroke={accent}
                                    strokeWidth="1"
                                    opacity="0.6"
                                />
                            )}
                        </g>
                    );
                })}

                {/* Main Body */}
                <path
                    d="
                        M130 25
                        C103 25 86 43 77 72
                        L60 133
                        Q53 158 53 185
                        L53 335
                        Q53 399 79 447
                        Q95 474 130 480
                        Q165 474 181 447
                        Q207 399 207 335
                        L207 185
                        Q207 158 200 133
                        L183 72
                        C174 43 157 25 130 25
                        Z
                    "
                    fill="url(#vehicle-body)"
                    stroke="#A99BC4"
                    strokeWidth="3"
                />

                {/* Front Hood */}
                <path
                    d="M83 100 Q130 78 177 100 L190 163 Q130 183 70 163 Z"
                    fill="#373141"
                    stroke="#756783"
                    strokeWidth="2"
                />

                {/* Front Windshield */}
                <path
                    d="M87 111 Q130 92 173 111 L181 158 Q130 175 79 158 Z"
                    fill="url(#vehicle-glass)"
                    stroke="#9E90B3"
                    strokeWidth="1.5"
                />

                {/* Roof */}
                <path
                    d="
                        M76 190
                        Q130 171 184 190
                        L177 319
                        Q130 338 83 319
                        Z
                    "
                    fill="#40394B"
                    stroke="#80728F"
                    strokeWidth="2"
                />

                {/* Roof Details */}
                <path
                    d="M88 197 Q130 185 172 197 L168 235 Q130 244 92 235 Z"
                    fill="#494252"
                    stroke="#746782"
                    strokeWidth="1.5"
                />

                <path
                    d="M85 270 Q130 280 175 270"
                    stroke="#80728F"
                    strokeWidth="1.5"
                />

                {/* Rear Window */}
                <path
                    d="
                        M84 350
                        Q130 337 176 350
                        L163 405
                        Q130 418 97 405
                        Z
                    "
                    fill="url(#vehicle-glass)"
                    stroke="#9E90B3"
                    strokeWidth="1.5"
                />

                {/* Front Details */}
                <path
                    d="M92 48 Q130 35 168 48"
                    stroke="#CFBDFE"
                    strokeWidth="3"
                    strokeLinecap="round"
                />

                <path
                    d="M73 87 L85 83 M187 87 L175 83"
                    stroke="#CFBDFE"
                    strokeWidth="4"
                    strokeLinecap="round"
                />

                {/* Rear Bumper */}
                <path
                    d="M82 450 Q130 473 178 450"
                    stroke="#A99BC4"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
            </svg>

            <p className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-onSurface/35 uppercase">
                Vehicle layout
            </p>
        </div>
    );
}
