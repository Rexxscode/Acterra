import { useId } from 'react';
import { cn } from '@/lib/utils';

interface AerionMascotProps {
    className?: string;
}

/**
 * Aerion — an original friendly cloud mascot drawn in SVG.
 * A single fluffy cloud with a subtle amber sparkle accent.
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
                <linearGradient id={`${id}-cloud`} x1="10" y1="18" x2="78" y2="68" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FFFFFF" />
                    <stop offset="1" stopColor="#DCE9FF" />
                </linearGradient>
            </defs>

            {/* Cloud body */}
            <path
                d="M22 66C11 66 3 59 3 50.5 3 42.5 9.5 36.5 18 36c3-10.5 12.5-18 24-18 10.5 0 19.5 6 24 15 3.5-2.5 8-4 13-4 13.5 0 23 9.5 23 21 0 9-6.5 16-17 16H22Z"
                fill={`url(#${id}-cloud)`}
                stroke="#10264C"
                strokeWidth="2.6"
                strokeLinejoin="round"
            />

            {/* Soft highlight */}
            <path
                d="M31 33c3.6-5.2 9.8-7.8 15.6-7"
                stroke="#9DBBF7"
                strokeWidth="2.4"
                strokeLinecap="round"
            />

            {/* Face */}
            <circle cx="44.5" cy="48" r="3.2" fill="#10264C" />
            <circle cx="60.5" cy="48" r="3.2" fill="#10264C" />
            <circle cx="45.6" cy="46.9" r="1.05" fill="#FFFFFF" />
            <circle cx="61.6" cy="46.9" r="1.05" fill="#FFFFFF" />
            <path
                d="M46.5 56c3.4 4 8.6 4 12 0"
                stroke="#10264C"
                strokeWidth="2.4"
                strokeLinecap="round"
            />
            <circle cx="36.5" cy="54.5" r="3" fill="#F6B7B7" opacity="0.7" />
            <circle cx="68.5" cy="54.5" r="3" fill="#F6B7B7" opacity="0.7" />

            {/* Amber sparkle accent */}
            <path
                d="M98 11l1.8 4.2L104 17l-4.2 1.8L98 23l-1.8-4.2L92 17l4.2-1.8L98 11Z"
                fill="#F2A93B"
            />
        </svg>
    );
}
