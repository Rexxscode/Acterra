import { cn } from '@/lib/utils';

/**
 * ACTERRA brand marks — "The Terrace".
 * Symbol: a geometric A whose left leg climbs in three terraces.
 * Wordmark: Manrope 600 (OFL) outlined to vector paths, so no webfont is required.
 * All marks paint with currentColor unless noted.
 */

const SYMBOL_PATH = 'M128 40 L212 216 H44 V156 H70 V98 H96 V40 Z M128 82 L152 172 H104 Z';
const CTERRA_PATH = 'M47.3 93.9Q33.5 93.9 23.8 87.9Q14.1 81.8 9 71Q3.8 60.2 3.8 46Q3.8 31.8 9 21Q14.1 10.2 23.8 4.1Q33.5 -1.9 47.3 -1.9Q63.2 -1.9 73.7 6.1Q84.1 14.2 88.2 27.8L74.7 31.4Q72 21.8 65.1 16.3Q58.3 10.8 47.3 10.8Q37.6 10.8 31 15.2Q24.5 19.6 21.2 27.5Q18 35.5 18 46Q17.9 56.5 21.2 64.5Q24.5 72.4 31 76.8Q37.6 81.2 47.3 81.2Q58.3 81.2 65.1 75.7Q72 70.2 74.7 60.6L88.2 64.2Q84.1 77.8 73.7 85.9Q63.2 93.9 47.3 93.9Z M128.2 92V12.6H97.6V0H172.2V12.6H141.6V92Z M185.4 92V0H244.2V12.6H198.8V38.4H236.5V51H198.8V79.4H244.2V92Z M262.5 92V0H299.7Q301 0 303 0.1Q305 0.2 306.8 0.5Q314.5 1.7 319.6 5.8Q324.7 9.8 327.3 15.9Q329.8 22 329.8 29.5Q329.8 40.4 324.2 48.4Q318.6 56.4 307.4 58.3L301.9 59H275.9V92ZM316.3 92 298.2 54.6 311.6 51.1 331.6 92ZM275.9 46.3H299.2Q300.5 46.3 302 46.2Q303.6 46.1 305 45.7Q309.1 44.8 311.6 42.2Q314.1 39.6 315.2 36.2Q316.2 32.8 316.2 29.5Q316.2 26.1 315.2 22.7Q314.1 19.4 311.6 16.8Q309.1 14.2 305 13.2Q303.6 12.8 302 12.7Q300.5 12.6 299.2 12.6H275.9Z M348.6 92V0H385.8Q387.2 0 389.1 0.1Q391.1 0.2 392.9 0.5Q400.6 1.7 405.7 5.8Q410.9 9.8 413.4 15.9Q416 22 416 29.5Q416 40.4 410.3 48.4Q404.7 56.4 393.5 58.3L388 59H362V92ZM402.4 92 384.3 54.6 397.8 51.1 417.7 92ZM362 46.3H385.3Q386.6 46.3 388.1 46.2Q389.7 46.1 391.1 45.7Q395.2 44.8 397.7 42.2Q400.2 39.6 401.3 36.2Q402.4 32.8 402.4 29.5Q402.4 26.1 401.3 22.7Q400.2 19.4 397.7 16.8Q395.2 14.2 391.1 13.2Q389.7 12.8 388.1 12.7Q386.6 12.6 385.3 12.6H362Z M428.4 92 458.3 0H477.5L507.4 92H493.5L466 8.1H469.4L442.2 92ZM443.9 71.2V58.7H491.9V71.2Z';

interface BrandMarkProps {
    className?: string;
    /** Accessible name. Omit when the mark sits beside its own text or inside a labelled link. */
    title?: string;
}

/** The Terrace-A symbol alone. 256×256 canvas. */
export function BrandSymbol({ className, title }: BrandMarkProps) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 256 256"
            className={cn('shrink-0', className)}
            role={title ? 'img' : undefined}
            aria-label={title}
            aria-hidden={title ? undefined : true}
            focusable="false"
        >
            {title && <title>{title}</title>}
            <path fill="currentColor" fillRule="evenodd" d={SYMBOL_PATH} />
        </svg>
    );
}

/** Horizontal lockup: the Terrace-A doubles as the first letter of CTERRA. 818×256 canvas. */
export function BrandLockup({ className, title }: BrandMarkProps) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 818 256"
            className={cn('shrink-0', className)}
            role={title ? 'img' : undefined}
            aria-label={title}
            aria-hidden={title ? undefined : true}
            focusable="false"
        >
            {title && <title>{title}</title>}
            <g transform="translate(28 24) scale(0.8125)">
                <path fill="currentColor" fillRule="evenodd" d={SYMBOL_PATH} />
            </g>
            <path transform="translate(280 82)" fill="currentColor" d={CTERRA_PATH} />
        </svg>
    );
}

/** App-icon lockup: white Terrace-A on the Deep Navy rounded tile. */
export function BrandIcon({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 256 256"
            className={cn('shrink-0', className)}
            aria-hidden="true"
            focusable="false"
        >
            <rect width="256" height="256" rx="56" fill="#10264C" />
            <path
                transform="translate(17.92 17.92) scale(0.86)"
                fill="#FFFFFF"
                fillRule="evenodd"
                d={SYMBOL_PATH}
            />
        </svg>
    );
}
