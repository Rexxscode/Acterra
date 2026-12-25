const CLOUDS = [
    { x: 120, y: 25, scale: 1.05, opacity: 0.95 },
    { x: 690, y: 125, scale: 1.15, opacity: 0.95 },
    { x: 1055, y: 60, scale: 1.2, opacity: 0.95 },
    { x: 470, y: 255, scale: 0.72, opacity: 0.78 },
    { x: 70, y: 250, scale: 0.6, opacity: 0.7 },
    { x: 150, y: 590, scale: 1.45, opacity: 0.92 },
    { x: 590, y: 670, scale: 1.55, opacity: 0.9 },
    { x: 1085, y: 545, scale: 0.95, opacity: 0.9 },
];

const PLANE_WINDOWS = [20, 46, 72, 98, 124];
const SPEED_DASHES: Array<[number, number, number]> = [
    [470, 282, 50],
    [560, 238, 46],
    [588, 430, 46],
    [510, 512, 42],
    [640, 470, 36],
    [420, 396, 36],
    [610, 606, 40],
];

const TRAIL_DOTS = Array.from({ length: 24 }, (_, index) => {
    const t = index / 23;
    return {
        x: 332 + t * 700,
        r: 3.5 + Math.sin(Math.PI * Math.min(1, t * 1.15)) * 11,
        opacity: 0.4 - t * 0.3,
    };
});

export function AuthFlightOverlay() {
    return (
        <div aria-hidden="true" className="auth-flight-root">
            <div className="auth-flight-layer auth-flight-sky">
                <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
                    <defs>
                        <filter id="auth-flight-cloud-shadow" x="-60%" y="-80%" width="220%" height="320%">
                            <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#8FA8E8" floodOpacity="0.62" />
                        </filter>
                    </defs>
                    {CLOUDS.map((cloud, index) => (
                        <g
                            key={index}
                            transform={`translate(${cloud.x} ${cloud.y}) scale(${cloud.scale})`}
                            opacity={cloud.opacity}
                            filter="url(#auth-flight-cloud-shadow)"
                        >
                            <ellipse cx="0" cy="18" rx="108" ry="36" fill="#FFFFFF" />
                            <circle cx="-62" cy="0" r="42" fill="#FFFFFF" />
                            <circle cx="-10" cy="-18" r="55" fill="#FFFFFF" />
                            <circle cx="48" cy="-2" r="46" fill="#FFFFFF" />
                            <circle cx="90" cy="18" r="30" fill="#FFFFFF" />
                            <rect x="-98" y="16" width="204" height="32" rx="16" fill="#FFFFFF" />
                        </g>
                    ))}
                </svg>
            </div>

            <div className="auth-flight-layer auth-flight-rig">
                <div className="auth-flight-rig-inner">
                    <svg
                        viewBox="0 0 1280 720"
                        preserveAspectRatio="none"
                        className="auth-flight-rig-svg"
                    >
                        {/* Speed dashes */}
                        <g
                            stroke="#4C74DA"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            opacity="0.75"
                            vectorEffect="non-scaling-stroke"
                        >
                            {SPEED_DASHES.map(([x, y, width], index) => (
                                <line
                                    key={index}
                                    x1={x}
                                    y1={y}
                                    x2={x + width}
                                    y2={y}
                                    vectorEffect="non-scaling-stroke"
                                />
                            ))}
                        </g>

                        {/* Tether lines from plane tail to the boundary dots */}
                        <g stroke="#12264F" strokeWidth="3.5" strokeLinecap="round">
                            <line x1={311} y1={356} x2={636.8} y2={126} vectorEffect="non-scaling-stroke" />
                            <line x1={311} y1={364} x2={636.8} y2={594} vectorEffect="non-scaling-stroke" />
                        </g>

                        {/* Curved wipe boundary */}
                        <path
                            d="M 656 -30 Q 596 360 656 750"
                            fill="none"
                            stroke="#6C8CE6"
                            strokeWidth="3"
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>

                    {/* Trailing dotted wake */}
                    <div className="auth-flight-trail">
                        {TRAIL_DOTS.map((dot, index) => (
                            <span
                                key={index}
                                className="auth-flight-trail-dot"
                                style={{
                                    left: `${(dot.x / 1280) * 100}%`,
                                    width: `clamp(3px, ${(dot.r / 12.8).toFixed(2)}vw, ${dot.r.toFixed(1)}px)`,
                                    opacity: dot.opacity,
                                }}
                            />
                        ))}
                    </div>

                    {/* Boundary anchor dots */}
                    <span className="auth-flight-dot auth-flight-dot-top" />
                    <span className="auth-flight-dot auth-flight-dot-bottom" />

                    {/* Plane */}
                    <svg viewBox="0 0 280 200" className="auth-flight-plane">
                        <polygon points="134,74 190,10 250,10 218,74" fill="#12264F" />
                        <polygon points="134,126 192,190 252,190 218,126" fill="#12264F" />
                        <polygon points="216,74 268,48 250,76" fill="#12264F" />
                        <polygon points="216,126 268,152 250,124" fill="#12264F" />
                        <rect x={8} y={72} width={232} height={56} rx={28} fill="#2457D6" />
                        <rect x={20} y={84} width={26} height={32} rx={13} fill="#BFD3FF" />
                        {PLANE_WINDOWS.map((cx) => (
                            <circle key={cx} cx={cx} cy={100} r={5.5} fill="#FFFFFF" />
                        ))}
                    </svg>
                </div>
            </div>
        </div>
    );
}
