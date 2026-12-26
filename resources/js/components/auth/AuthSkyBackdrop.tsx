const CLOUDS = [
    { x: 110, y: 35, scale: 1.05, opacity: 0.95 },
    { x: 1135, y: 55, scale: 1.15, opacity: 0.95 },
    { x: 1010, y: 205, scale: 0.68, opacity: 0.85 },
    { x: 95, y: 330, scale: 0.64, opacity: 0.85 },
    { x: 1185, y: 470, scale: 0.95, opacity: 0.9 },
    { x: 150, y: 615, scale: 1.35, opacity: 0.92 },
    { x: 640, y: 710, scale: 1.35, opacity: 0.9 },
    { x: 1090, y: 640, scale: 1.05, opacity: 0.9 },
];

export function AuthSkyBackdrop() {
    return (
        <div aria-hidden="true" className="auth-sky-backdrop">
            <div className="auth-sky-clouds">
                <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
                    <defs>
                        <filter id="auth-sky-cloud-shadow" x="-60%" y="-80%" width="220%" height="320%">
                            <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#8FA8E8" floodOpacity="0.5" />
                        </filter>
                    </defs>
                    {CLOUDS.map((cloud, index) => (
                        <g
                            key={index}
                            transform={`translate(${cloud.x} ${cloud.y}) scale(${cloud.scale})`}
                            opacity={cloud.opacity}
                            filter="url(#auth-sky-cloud-shadow)"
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
        </div>
    );
}
