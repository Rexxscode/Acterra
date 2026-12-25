import { router } from '@inertiajs/react';
import type { MouseEvent } from 'react';

export type AuthFlightDirection = 'to-register' | 'to-login';

type DocumentWithViewTransition = Document & {
    startViewTransition?: (callback: () => void | Promise<void>) => ViewTransition;
};

function canUseAuthFlight(): boolean {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return typeof (document as DocumentWithViewTransition).startViewTransition === 'function';
}

export function startAuthFlight(
    href: string,
    direction: AuthFlightDirection,
    event?: MouseEvent<Element>,
): void {
    if (event) {
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }
        event.preventDefault();
    }

    if (!canUseAuthFlight()) {
        router.visit(href);
        return;
    }

    const root = document.documentElement;
    const cleanup = () => {
        if (root.dataset.authFlight === direction) {
            delete root.dataset.authFlight;
        }
    };

    let safetyTimer = 0;

    router.visit(href, {
        viewTransition: (transition) => {
            root.dataset.authFlight = direction;
            window.clearTimeout(safetyTimer);
            safetyTimer = window.setTimeout(cleanup, 2600);
            transition.finished.finally(() => {
                window.clearTimeout(safetyTimer);
                cleanup();
            });
        },
    });
}
