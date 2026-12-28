import { useId } from 'react';
import { cn } from '@/lib/utils';

interface AerionMascotProps {
    className?: string;
}

/**
 * Aerion — an original half-cloud, half-airplane mascot drawn in SVG.
 * Cloud puffs form the tail and face; the sleek blue nose, cockpit, wing,
 * and amber tail stripe form the airplane half.
 */
export function AerionMascot({ className }: AerionMascotProps) {
    const id = useId().replace(/:/g, '');

    return (
        <svg
            viewBox="0 0 112 80"
            className={cn('h-10 w-auto', className)}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            focusable="false"
        >
            <defs>
                <linearGradient id={`${id}-cloud`} x1="18" y1="20" x2="54" y2="68" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FFFFFF" />
                    <stop offset="1" stopColor="#DCE9FF" />
                </linearGradient>
                <linearGradient id={`${id}-body`} x1="48" y1="34" x2="102" y2="68" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#3D7BF5" />
                    <stop offset="1" stopColor="#2864DB" />
                </linearGradient>
            </defs>

            {/* Contrail puffs */}
            <path d="M2 58h9M5 49h7M1 67h6" stroke="#F2A93B" strokeWidth="3" strokeLinecap="round" opacity="0.9" />

            {/* Airplane half: fuselage + nose */}
            <path
                d="M46 37h35c11.6 0 21 9.4 21 21s-9.4 18-21 18H46V37Z"
                fill={`url(#${id}-body)`}
                stroke="#10264C"
                strokeWidth="2.4"
                strokeLinejoin="round"
            />

            {/* Swept wing with amber tip */}
            <path
                d="M57 46 82 21c2.2-2.2 6-0.7 6 2.4V48H57Z"
                fill="#10264C"
                stroke="#10264C"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <path d="M84 19.5 93 15l2.6 5.4-9 4.2-2.6-5.1Z" fill="#F2A93B" />

            {/* Tail fin rising from the cloud */}
            <path
                d="M21 37 27.5 16c1-3.1 5.3-3.4 6.7-0.4L41 35 21 37Z"
                fill="#10264C"
                stroke="#10264C"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <path d="M27.5 23.5 34 21l1.4 3.7-6.7 2.4-1.2-3.6Z" fill="#F2A93B" />

            {/* Cockpit window */}
            <path
                d="M73 42.5h9.5c5.8 0 10.4 4.2 11.1 9.8l0.2 1.7H73V42.5Z"
                fill="#EAF2FF"
                stroke="#10264C"
                strokeWidth="1.8"
                strokeLinejoin="round"
            />
            <path d="M85.5 43.5v10" stroke="#9DBBF7" strokeWidth="1.6" strokeLinecap="round" />

            {/* Nose light + propeller spark */}
            <circle cx="96" cy="56" r="2.4" fill="#F2A93B" />
            <path d="M105 56h5" stroke="#F2A93B" strokeWidth="3" strokeLinecap="round" />

            {/* Cloud half: fluffy body overlapping the fuselage */}
            <path
                d="M13 62c-6.4 0-11.5-4.8-11.5-10.8 0-5.6 4.2-10.2 9.8-10.7C12.4 32.7 19.3 27 27.9 27c6.7 0 12.5 3.7 15.3 9.1 1.5-0.6 3.2-0.9 5-0.9 7.3 0 13.3 5.6 13.3 12.4 0 7.2-6 13.4-13.3 13.4H13Z"
                fill={`url(#${id}-cloud)`}
                stroke="#10264C"
                strokeWidth="2.4"
                strokeLinejoin="round"
            />
            <path
                d="M36.5 34.5c2.6-2.1 5.8-2.8 8.6-2"
                stroke="#9DBBF7"
                strokeWidth="2.2"
                strokeLinecap="round"
            />

            {/* Face */}
            <circle cx="25.5" cy="47.5" r="2.4" fill="#10264C" />
            <circle cx="38.5" cy="47.5" r="2.4" fill="#10264C" />
            <circle cx="26.3" cy="46.7" r="0.8" fill="#FFFFFF" />
            <circle cx="39.3" cy="46.7" r="0.8" fill="#FFFFFF" />
            <path
                d="M26 54.2c3 3.2 9 3.2 12 0"
                stroke="#10264C"
                strokeWidth="2.2"
                strokeLinecap="round"
            />
            <circle cx="20" cy="53.5" r="2.2" fill="#F6B7B7" opacity="0.7" />
            <circle cx="44" cy="53.5" r="2.2" fill="#F6B7B7" opacity="0.7" />
        </svg>
    );
}
