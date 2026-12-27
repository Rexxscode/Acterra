import type { RefObject } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap';

type RevealKind = 'up' | 'down' | 'left' | 'right' | 'zoom' | 'fade';

const FROM_VARS: Record<RevealKind, gsap.TweenVars> = {
    up: { y: 26 },
    down: { y: -26 },
    left: { x: 28 },
    right: { x: -28 },
    zoom: { scale: 0.94, y: 14 },
    fade: {},
};

function resolveKind(value: string | undefined): RevealKind {
    if (value && value in FROM_VARS) {
        return value as RevealKind;
    }
    return 'up';
}

function isViewTransitionActive(): boolean {
    if (typeof document === 'undefined' || !('startViewTransition' in document)) {
        return false;
    }
    try {
        return document.documentElement.matches(':active-view-transition');
    } catch {
        return false;
    }
}

export function usePageReveal(scopeRef: RefObject<HTMLElement | null>, dependency: string): void {
    useGSAP(
        () => {
            const scope = scopeRef.current;
            if (!scope) return;

            const elements = gsap.utils.toArray<HTMLElement>('[data-reveal]', scope);

            if (isViewTransitionActive() || scope.querySelector('.mission-transition')) {
                return;
            }

            if (prefersReducedMotion()) {
                gsap.set(scope, { clearProps: 'all' });
                gsap.set(elements, { clearProps: 'all' });
                return;
            }

            gsap.fromTo(
                scope,
                { autoAlpha: 0, y: 6 },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.22,
                    ease: 'power2.out',
                    clearProps: 'transform,opacity,visibility',
                },
            );

            if (elements.length === 0) return;

            elements.forEach((el) => {
                const kind = resolveKind(el.dataset.reveal);
                const rawDelay = Number(el.dataset.revealDelay ?? 0);
                const delay = Number.isFinite(rawDelay) ? Math.max(0, rawDelay) / 1000 : 0;

                gsap.fromTo(
                    el,
                    { autoAlpha: 0, ...FROM_VARS[kind] },
                    {
                        autoAlpha: 1,
                        x: 0,
                        y: 0,
                        scale: 1,
                        duration: 0.7,
                        delay,
                        ease: 'power3.out',
                        clearProps: 'transform,opacity,visibility',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 88%',
                            once: true,
                        },
                    },
                );
            });

            let cancelled = false;
            const refresh = () => {
                if (!cancelled) {
                    ScrollTrigger.refresh();
                }
            };

            if (typeof document !== 'undefined' && document.fonts?.ready) {
                void document.fonts.ready.then(refresh);
            }
            const timer = window.setTimeout(refresh, 450);

            return () => {
                cancelled = true;
                window.clearTimeout(timer);
            };
        },
        { scope: scopeRef, dependencies: [dependency], revertOnUpdate: true },
    );
}
