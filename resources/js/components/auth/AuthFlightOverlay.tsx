const CURVE_SHAPE: Array<[number, number]> = [
    [0, 3.0],
    [5, 1.2],
    [10, -0.4],
    [15, -2.2],
    [20.8, -3.75],
    [26, -3.1],
    [32, -2.0],
    [40, -0.75],
    [46, -0.15],
    [50, 0.0],
    [54, -0.15],
    [60, -0.75],
    [68, -2.0],
    [74, -3.1],
    [79.2, -3.75],
    [85, -2.2],
    [90, -0.4],
    [95, 1.2],
    [100, 3.0],
];

function curveOffsetAt(percent: number): number {
    for (let i = 0; i < CURVE_SHAPE.length - 1; i++) {
        const [t0, o0] = CURVE_SHAPE[i];
        const [t1, o1] = CURVE_SHAPE[i + 1];
        if (percent >= t0 && percent <= t1) {
            return o0 + ((o1 - o0) * (percent - t0)) / (t1 - t0);
        }
    }
    return 0;
}

const TEAR_PATH = Array.from({ length: 101 }, (_, percent) => {
    const offset = curveOffsetAt(percent);
    const x = 640 + offset * 12.8;
    const y = (percent / 100) * 720;
    return `${percent === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
}).join(' ');

const SPEED_DASHES: Array<[number, number, number]> = [
    [300, 64, 30],
    [520, 112, 24],
    [666, 70, 26],
    [250, 250, 26],
    [540, 292, 22],
    [700, 240, 24],
    [380, 430, 26],
    [620, 426, 20],
    [760, 500, 24],
    [330, 580, 26],
    [560, 620, 22],
    [900, 140, 24],
    [860, 360, 22],
];

const PLANE_WINDOWS = [92, 112, 132, 152, 172];

const TRAIL_DOTS = Array.from({ length: 16 }, (_, index) => {
    const p = index / 15;
    return {
        x: 11 + p * 36,
        size: 3.5 + 12.5 * Math.pow(p, 0.75),
        opacity: 0.75 * (1 - Math.pow(p, 2.2)),
    };
});

export function AuthFlightOverlay() {
    return (
        <div aria-hidden="true" className="auth-flight-root">
            <div className="auth-flight-layer auth-flight-dashes">
                <svg viewBox="0 0 1280 720" preserveAspectRatio="none" className="h-full w-full">
                    <g
                        stroke="#5D80E0"
                        strokeWidth="3"
                        strokeLinecap="round"
                        opacity="0.85"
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
                </svg>
            </div>

            <div className="auth-flight-layer auth-flight-tear">
                <div className="auth-flight-tear-inner">
                    <svg
                        viewBox="0 0 1280 720"
                        preserveAspectRatio="none"
                        className="auth-flight-tear-svg"
                    >
                        <path
                            d={TEAR_PATH}
                            fill="none"
                            stroke="#6C8CE6"
                            strokeWidth="3"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>
                    <span className="auth-flight-dot auth-flight-dot-top" />
                    <span className="auth-flight-dot auth-flight-dot-bottom" />
                </div>
            </div>

            <div className="auth-flight-layer auth-flight-tether auth-flight-tether-top" />
            <div className="auth-flight-layer auth-flight-tether auth-flight-tether-bottom" />

            <div className="auth-flight-layer auth-flight-trail">
                <div className="auth-flight-trail-inner">
                    {TRAIL_DOTS.map((dot, index) => (
                        <span
                            key={index}
                            className="auth-flight-trail-dot"
                            style={{
                                left: `calc(50% + ${dot.x.toFixed(2)}vw)`,
                                width: `${(dot.size / 12.8).toFixed(3)}vw`,
                                opacity: dot.opacity,
                            }}
                        />
                    ))}
                </div>
            </div>

            <div className="auth-flight-layer auth-flight-plane">
                <div className="auth-flight-plane-inner">
                    <svg viewBox="0 0 280 110" className="auth-flight-plane-svg">
                        <polygon points="196,36 240,2 262,2 232,36" fill="#12264F" />
                        <polygon points="196,74 240,108 262,108 232,74" fill="#12264F" />
                        <polygon points="244,36 266,18 276,18 258,36" fill="#12264F" />
                        <polygon points="244,74 266,92 276,92 258,74" fill="#12264F" />
                        <rect x="8" y="32" width="238" height="46" rx="23" fill="#2457D6" />
                        <rect x="20" y="40" width="34" height="18" rx="9" fill="#BFD3FF" />
                        {PLANE_WINDOWS.map((cx) => (
                            <circle key={cx} cx={cx} cy="55" r="5.5" fill="#FFFFFF" />
                        ))}
                    </svg>
                </div>
            </div>
        </div>
    );
}
