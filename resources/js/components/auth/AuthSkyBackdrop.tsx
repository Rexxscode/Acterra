import { type CSSProperties, useEffect, useId, useRef } from 'react';

interface Cloud {
    x: number;
    y: number;
    scale: number;
    opacity: number;
}

interface SkyLayer {
    id: 'far' | 'mid' | 'near';
    speed: number;
    clouds: Cloud[];
}

const SKY_LAYERS: SkyLayer[] = [
    {
        id: 'far',
        speed: 0.14,
        clouds: [
            { x: 140, y: 175, scale: 0.56, opacity: 0.7 },
            { x: 480, y: 120, scale: 0.44, opacity: 0.58 },
            { x: 825, y: 190, scale: 0.5, opacity: 0.64 },
            { x: 1120, y: 150, scale: 0.58, opacity: 0.7 },
            { x: 285, y: 515, scale: 0.48, opacity: 0.6 },
            { x: 930, y: 575, scale: 0.52, opacity: 0.64 },
            { x: 545, y: 640, scale: 0.44, opacity: 0.56 },
        ],
    },
    {
        id: 'mid',
        speed: 0.3,
        clouds: [
            { x: 255, y: 235, scale: 0.9, opacity: 0.88 },
            { x: 615, y: 130, scale: 0.84, opacity: 0.84 },
            { x: 985, y: 255, scale: 0.95, opacity: 0.9 },
            { x: 1105, y: 485, scale: 0.74, opacity: 0.8 },
            { x: 370, y: 565, scale: 0.84, opacity: 0.86 },
            { x: 795, y: 600, scale: 0.88, opacity: 0.88 },
        ],
    },
    {
        id: 'near',
        speed: 0.52,
        clouds: [
            { x: 215, y: 350, scale: 1.16, opacity: 0.94 },
            { x: 1050, y: 415, scale: 1.2, opacity: 0.94 },
            { x: 665, y: 190, scale: 1.1, opacity: 0.92 },
            { x: 690, y: 590, scale: 1.2, opacity: 0.93 },
        ],
    },
];

const STAR_COUNT = 36;
const FIREFLY_COUNT = 8;

function seededRandom(seed: number): () => number {
    let state = seed;
    return () => {
        state += 0x6d2b79f5;
        let value = state;
        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}

const starRandom = seededRandom(20261226);
const STARS = Array.from({ length: STAR_COUNT }, () => ({
    left: Number((starRandom() * 100).toFixed(2)),
    top: Number((starRandom() * 70).toFixed(2)),
    size: Number((1 + starRandom() * 2.1).toFixed(2)),
    duration: Number((2.6 + starRandom() * 3.8).toFixed(2)),
    delay: Number((-starRandom() * 6).toFixed(2)),
}));

const SPARKLE_STARS = [
    { left: '10%', top: '21%', size: 18, delay: '0s', duration: '4.8s' },
    { left: '37%', top: '9%', size: 13, delay: '-1.4s', duration: '3.9s' },
    { left: '58%', top: '25%', size: 11, delay: '-2.6s', duration: '5.4s' },
    { left: '24%', top: '41%', size: 10, delay: '-0.8s', duration: '4.3s' },
];

const fireflyRandom = seededRandom(9142026);
const FIREFLIES = Array.from({ length: FIREFLY_COUNT }, () => ({
    left: Number((4 + fireflyRandom() * 92).toFixed(2)),
    top: Number((60 + fireflyRandom() * 29).toFixed(2)),
    size: Number((2.6 + fireflyRandom() * 3).toFixed(2)),
    driftX: Math.round((fireflyRandom() - 0.5) * 64),
    driftY: Math.round(-18 - fireflyRandom() * 52),
    duration: Number((5.5 + fireflyRandom() * 5.5).toFixed(2)),
    delay: Number((-fireflyRandom() * 7).toFixed(2)),
}));

function CloudShape() {
    return (
        <>
            <ellipse cx="0" cy="18" rx="108" ry="36" fill="currentColor" />
            <circle cx="-62" cy="0" r="42" fill="currentColor" />
            <circle cx="-10" cy="-18" r="55" fill="currentColor" />
            <circle cx="48" cy="-2" r="46" fill="currentColor" />
            <circle cx="90" cy="18" r="30" fill="currentColor" />
            <rect x="-98" y="16" width="204" height="32" rx="16" fill="currentColor" />
        </>
    );
}

function CloudTile({ layer }: { layer: SkyLayer }) {
    return (
        <div className="auth-sky-tile">
            <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
                {layer.clouds.map((cloud, index) => (
                    <g
                        key={index}
                        transform={`translate(${cloud.x} ${cloud.y}) scale(${cloud.scale})`}
                        opacity={cloud.opacity}
                    >
                        <CloudShape />
                    </g>
                ))}
            </svg>
        </div>
    );
}

function Hills({ variant }: { variant: 'day' | 'night' }) {
    return (
        <div className={`auth-sky-ground auth-sky-ground-${variant}`}>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="auth-sky-hills">
                <path
                    className="auth-sky-hill-back"
                    d="M0 148 C 170 104 320 180 500 156 C 690 130 812 76 988 122 C 1168 168 1286 116 1440 140 L1440 240 L0 240 Z"
                />
                <path
                    className="auth-sky-hill-front"
                    d="M0 194 C 196 158 352 218 556 194 C 752 170 902 152 1092 184 C 1246 210 1348 198 1440 180 L1440 240 L0 240 Z"
                />
            </svg>
        </div>
    );
}

function Sun({ gradientId }: { gradientId: string }) {
    return (
        <div className="auth-sky-sun-wrap">
            <span className="auth-sky-sun-glow" />
            <svg className="auth-sky-sun" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
                <defs>
                    <radialGradient id={gradientId} cx="38%" cy="34%" r="72%">
                        <stop offset="0%" stopColor="#FFF8D6" />
                        <stop offset="48%" stopColor="#FFE07A" />
                        <stop offset="100%" stopColor="#FFC24A" />
                    </radialGradient>
                </defs>
                <g className="auth-sky-sun-rays" stroke="#FFD166" strokeWidth="3.2" strokeLinecap="round">
                    {Array.from({ length: 12 }).map((_, index) => {
                        const angle = (index * 360) / 12;
                        const inner = index % 2 === 0 ? 30 : 33;
                        const outer = index % 2 === 0 ? 46 : 42;
                        return (
                            <line
                                key={index}
                                x1="60"
                                y1={60 - inner}
                                x2="60"
                                y2={60 - outer}
                                transform={`rotate(${angle} 60 60)`}
                            />
                        );
                    })}
                </g>
                <circle cx="60" cy="60" r="25" fill={`url(#${gradientId})`} />
            </svg>
        </div>
    );
}

function Moon({ gradientId, maskId }: { gradientId: string; maskId: string }) {
    return (
        <div className="auth-sky-moon-wrap">
            <span className="auth-sky-moon-glow" />
            <svg className="auth-sky-moon" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
                <defs>
                    <radialGradient id={gradientId} cx="36%" cy="32%" r="78%">
                        <stop offset="0%" stopColor="#FFFDF2" />
                        <stop offset="58%" stopColor="#F3E8C2" />
                        <stop offset="100%" stopColor="#D5C08A" />
                    </radialGradient>
                    <mask id={maskId}>
                        <circle cx="60" cy="60" r="35" fill="#FFFFFF" />
                        <circle cx="82" cy="45" r="31" fill="#000000" />
                    </mask>
                </defs>
                <g mask={`url(#${maskId})`}>
                    <circle cx="60" cy="60" r="35" fill={`url(#${gradientId})`} />
                    <circle cx="45" cy="72" r="7" fill="#C9B47C" opacity="0.26" />
                    <circle cx="55" cy="86" r="4" fill="#C9B47C" opacity="0.22" />
                    <circle cx="40" cy="56" r="3.4" fill="#C9B47C" opacity="0.2" />
                </g>
            </svg>
        </div>
    );
}

function SparkleStar({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
            <path
                d="M12 0 C13 7 17 11 24 12 C17 13 13 17 12 24 C11 17 7 13 0 12 C7 11 11 7 12 0 Z"
                fill="currentColor"
            />
        </svg>
    );
}

function prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function shouldAnimateSkyScroll(): boolean {
    if (typeof window === 'undefined' || prefersReducedMotion()) return false;

    const nav = navigator as Navigator & {
        connection?: { saveData?: boolean };
        deviceMemory?: number;
    };
    if (nav.connection?.saveData) return false;
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return false;

    // The parallax writes transforms to three full-height SVG layers. Only run it on
    // large, fine-pointer screens where the compositor can absorb the work.
    return window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches;
}

export function AuthSkyBackdrop() {
    const rawId = useId();
    const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
    const sunGradientId = `auth-sky-sun-${safeId}`;
    const moonGradientId = `auth-sky-moon-${safeId}`;
    const moonMaskId = `auth-sky-moon-mask-${safeId}`;
    const layerRefs = useRef<Array<HTMLDivElement | null>>([]);

    useEffect(() => {
        if (!shouldAnimateSkyScroll()) return;

        const layers = layerRefs.current.filter((layer): layer is HTMLDivElement => layer !== null);
        if (layers.length === 0) return;

        let frame = 0;
        const measureTileHeight = () => {
            const height = layers[0]?.offsetHeight ?? 0;
            return Math.max(1, height > 0 ? height / 2 : window.innerHeight);
        };
        let tileHeight = measureTileHeight();

        const applyParallax = () => {
            frame = 0;
            const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);

            layerRefs.current.forEach((layer, index) => {
                if (!layer) return;
                const speed = SKY_LAYERS[index]?.speed ?? 0;
                const offset = (scrollY * speed) % tileHeight;
                layer.style.transform = `translate3d(0, ${-offset}px, 0)`;
            });
        };

        const requestUpdate = () => {
            if (!frame) {
                frame = window.requestAnimationFrame(applyParallax);
            }
        };

        const handleResize = () => {
            tileHeight = measureTileHeight();
            requestUpdate();
        };

        applyParallax();
        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', handleResize);

        return () => {
            if (frame) {
                window.cancelAnimationFrame(frame);
            }
            window.removeEventListener('scroll', requestUpdate);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return (
        <div aria-hidden="true" className="auth-sky-backdrop">
            <div className="auth-sky-atmosphere">
                {/* Daytime birds */}
                <div className="auth-sky-daysky">
                    <div className="auth-sky-birds">
                        <svg className="auth-sky-bird auth-sky-bird-1" viewBox="0 0 34 14">
                            <path d="M2 9 C6 2 12 2 17 8 C22 2 28 2 32 9" />
                        </svg>
                        <svg className="auth-sky-bird auth-sky-bird-2" viewBox="0 0 34 14">
                            <path d="M2 9 C6 2 12 2 17 8 C22 2 28 2 32 9" />
                        </svg>
                        <svg className="auth-sky-bird auth-sky-bird-3" viewBox="0 0 34 14">
                            <path d="M2 9 C6 2 12 2 17 8 C22 2 28 2 32 9" />
                        </svg>
                    </div>
                </div>

                {/* Night stars, shooting stars and fireflies (moon rides the orbit wheel) */}
                <div className="auth-sky-nightsky">
                    <div className="auth-sky-stars">
                        {STARS.map((star, index) => (
                            <span
                                key={index}
                                className="auth-sky-star"
                                style={{
                                    left: `${star.left}%`,
                                    top: `${star.top}%`,
                                    width: `${star.size}px`,
                                    height: `${star.size}px`,
                                    animationDuration: `${star.duration}s`,
                                    animationDelay: `${star.delay}s`,
                                }}
                            />
                        ))}
                    </div>

                    {SPARKLE_STARS.map((sparkle, index) => (
                        <span
                            key={index}
                            className="auth-sky-sparkle"
                            style={
                                {
                                    left: sparkle.left,
                                    top: sparkle.top,
                                    width: `${sparkle.size}px`,
                                    height: `${sparkle.size}px`,
                                    animationDelay: sparkle.delay,
                                    animationDuration: sparkle.duration,
                                } as CSSProperties
                            }
                        >
                            <SparkleStar />
                        </span>
                    ))}

                    <span className="auth-sky-shooting-star auth-sky-shooting-star-a" />
                    <span className="auth-sky-shooting-star auth-sky-shooting-star-b" />

                    <div className="auth-sky-fireflies">
                        {FIREFLIES.map((firefly, index) => (
                            <span
                                key={index}
                                className="auth-sky-firefly"
                                style={
                                    {
                                        left: `${firefly.left}%`,
                                        top: `${firefly.top}%`,
                                        width: `${firefly.size}px`,
                                        height: `${firefly.size}px`,
                                        '--firefly-x': `${firefly.driftX}px`,
                                        '--firefly-y': `${firefly.driftY}px`,
                                        '--firefly-duration': `${firefly.duration}s`,
                                        '--firefly-delay': `${firefly.delay}s`,
                                    } as CSSProperties
                                }
                            />
                        ))}
                    </div>
                </div>

                {/* Shared celestial wheel: the sun and moon glide sideways in the same direction
                    along a very wide, shallow arc */}
                <div className="auth-sky-orbit">
                    <div className="auth-sky-sun-upright">
                        <Sun gradientId={sunGradientId} />
                    </div>
                    <div className="auth-sky-moon-slot">
                        <div className="auth-sky-moon-upright">
                            <Moon gradientId={moonGradientId} maskId={moonMaskId} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Shared parallax cloud bank (sunlit by day, moonlit indigo by night) */}
            <div className="auth-sky-clouds">
                {SKY_LAYERS.map((layer, index) => (
                    <div
                        key={layer.id}
                        ref={(el) => {
                            layerRefs.current[index] = el;
                        }}
                        className={`auth-sky-layer auth-sky-layer-${layer.id}`}
                        data-sky-speed={layer.speed}
                    >
                        <CloudTile layer={layer} />
                        <CloudTile layer={layer} />
                    </div>
                ))}
            </div>

            <Hills variant="day" />
            <Hills variant="night" />
        </div>
    );
}
