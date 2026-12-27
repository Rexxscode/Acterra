import { cn } from '@/lib/utils';

/**
 * Acterra brand marks: "The Terrace".
 * Symbol: a geometric A whose left leg climbs in three terraces.
 * Wordmark: Manrope 600 (OFL) outlined to vector paths, so no webfont is required.
 * All marks paint with currentColor unless noted.
 */

const SYMBOL_PATH = 'M128 40 L212 216 H44 V156 H70 V98 H96 V40 Z M128 82 L152 172 H104 Z';
const WORDMARK_PATH = 'M2.6 0 33.5 -95H53.4L84.3 0H70L41.5 -86.7H45.1L17 0ZM18.7 -21.4V-34.4H68.3V-21.4Z M126.7 2Q115.7 2 108 -2.9Q100.4 -7.8 96.3 -16.3Q92.3 -24.8 92.2 -35.6Q92.3 -46.7 96.4 -55.1Q100.6 -63.6 108.3 -68.4Q116 -73.3 126.9 -73.3Q138.5 -73.3 146.8 -67.5Q155.1 -61.6 157.7 -51.5L144 -47.6Q142 -53.6 137.3 -56.9Q132.7 -60.3 126.7 -60.3Q119.9 -60.3 115.5 -57.1Q111.1 -53.9 109 -48.3Q106.9 -42.8 106.9 -35.6Q106.9 -24.6 111.9 -17.8Q116.9 -11 126.7 -11Q133.3 -11 137.4 -14.1Q141.6 -17.2 143.7 -22.9L157.7 -19.6Q154.2 -9.2 146.2 -3.6Q138.1 2 126.7 2Z M212 0Q205.3 1.3 198.8 1.1Q192.3 0.9 187.2 -1.4Q182.2 -3.7 179.6 -8.6Q177.3 -13.1 177.1 -17.7Q176.9 -22.2 176.9 -28.1V-91.1H190.8V-28.7Q190.8 -24.4 190.9 -21.3Q191 -18.1 192.3 -15.9Q194.6 -11.8 199.8 -11.3Q205 -10.7 212 -11.7ZM163.3 -60.2V-71.3H212V-60.2Z M258.6 2Q248 2 239.9 -2.7Q231.9 -7.3 227.5 -15.7Q223 -24 223 -35Q223 -46.7 227.4 -55.3Q231.8 -63.9 239.6 -68.6Q247.5 -73.3 257.9 -73.3Q268.8 -73.3 276.5 -68.2Q284.1 -63.2 287.9 -53.9Q291.7 -44.6 290.9 -31.7H277.1V-36.8Q277 -49.2 272.4 -55.1Q267.8 -61.1 258.5 -61.1Q248.1 -61.1 242.9 -54.5Q237.7 -48 237.7 -35.6Q237.7 -23.9 242.9 -17.5Q248.1 -11 257.9 -11Q264.4 -11 269.1 -14Q273.8 -16.9 276.5 -22.4L290 -18.1Q285.8 -8.5 277.4 -3.3Q268.9 2 258.6 2ZM233.2 -31.7V-42.5H284.1V-31.7Z M305.7 0V-71.3H318V-54L316.3 -56.2Q317.6 -59.7 319.7 -62.5Q321.8 -65.4 324.6 -67.3Q327.3 -69.2 330.6 -70.3Q334 -71.4 337.5 -71.6Q341 -71.9 344.2 -71.3V-58.3Q340.7 -59.3 336.4 -58.9Q332.2 -58.5 328.6 -56.2Q325.2 -54 323.3 -50.9Q321.4 -47.8 320.5 -44Q319.6 -40.2 319.6 -36V0Z M356.7 0V-71.3H369V-54L367.3 -56.2Q368.6 -59.7 370.7 -62.5Q372.8 -65.4 375.6 -67.3Q378.3 -69.2 381.6 -70.3Q385 -71.4 388.5 -71.6Q392 -71.9 395.2 -71.3V-58.3Q391.7 -59.3 387.5 -58.9Q383.2 -58.5 379.6 -56.2Q376.3 -54 374.3 -50.9Q372.4 -47.8 371.5 -44Q370.7 -40.2 370.7 -36V0Z M427.9 2Q420 2 414.6 -1Q409.3 -3.9 406.5 -8.7Q403.8 -13.6 403.8 -19.4Q403.8 -24.8 405.7 -28.9Q407.6 -33 411.4 -35.9Q415.1 -38.7 420.6 -40.5Q425.4 -41.9 431.4 -43Q437.4 -44 444 -44.9Q450.6 -45.9 457.2 -46.8L452.2 -44Q452.3 -52.4 448.6 -56.5Q445 -60.5 436.1 -60.5Q430.5 -60.5 425.8 -57.9Q421.1 -55.3 419.2 -49.3L406.4 -53.3Q409 -62.4 416.4 -67.8Q423.9 -73.3 436.2 -73.3Q445.8 -73.3 452.9 -70Q460 -66.7 463.3 -59.7Q465 -56.2 465.4 -52.3Q465.8 -48.4 465.8 -43.9V0H453.6V-16.3L455.9 -14.2Q451.5 -6 444.7 -2Q437.8 2 427.9 2ZM430.3 -9.3Q436.2 -9.3 440.4 -11.4Q444.6 -13.5 447.2 -16.7Q449.8 -19.9 450.6 -23.4Q451.7 -26.6 451.9 -30.6Q452 -34.5 452 -36.9L456.5 -35.2Q450 -34.3 444.6 -33.5Q439.3 -32.7 435 -31.9Q430.7 -31.2 427.3 -30.1Q424.4 -29.1 422.2 -27.7Q420 -26.3 418.7 -24.4Q417.5 -22.4 417.5 -19.5Q417.5 -16.8 418.8 -14.4Q420.2 -12.1 423.1 -10.7Q425.9 -9.3 430.3 -9.3Z';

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

/** Horizontal lockup: the Terrace-A symbol with the Acterra wordmark. 818×256 canvas. */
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
            <path transform="translate(280 174)" fill="currentColor" d={WORDMARK_PATH} />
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
