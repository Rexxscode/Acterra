import type { ReactNode } from 'react';
import { useRef } from 'react';
import { BrandLockup } from '@/components/brand/Logo';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';

interface AuthShellProps {
    hero: ReactNode;
    aside?: ReactNode;
    children: ReactNode;
}

function isAuthFlightActive(): boolean {
    return typeof document !== 'undefined' && Boolean(document.documentElement.dataset.authFlight);
}

export function AuthShell({ hero, aside, children }: AuthShellProps) {
    const rootRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const root = rootRef.current;
            if (!root) return;

            if (prefersReducedMotion() || isAuthFlightActive()) {
                return;
            }

            const heroEl = root.querySelector<HTMLElement>('[data-auth-hero]');
            const asideEl = root.querySelector<HTMLElement>('[data-auth-aside]');
            const cardEl = root.querySelector<HTMLElement>('[data-auth-card]');
            const logoEl = root.querySelector<HTMLElement>('[data-auth-logo]');
            const staggerItems = gsap.utils.toArray<HTMLElement>('[data-auth-stagger] > *', root);

            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

            if (heroEl) {
                tl.fromTo(heroEl, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.7 }, 0);
            }
            if (cardEl) {
                tl.fromTo(
                    cardEl,
                    { autoAlpha: 0, y: 26, scale: 0.985 },
                    { autoAlpha: 1, y: 0, scale: 1, duration: 0.72, clearProps: 'transform' },
                    0,
                );
            }
            if (logoEl) {
                tl.fromTo(
                    logoEl,
                    { autoAlpha: 0, y: 10, scale: 0.94 },
                    { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, clearProps: 'transform' },
                    0.08,
                );
            }
            if (staggerItems.length > 0) {
                tl.fromTo(
                    staggerItems,
                    { autoAlpha: 0, y: 14 },
                    { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.055, clearProps: 'transform' },
                    0.2,
                );
            }
            if (asideEl) {
                tl.fromTo(asideEl, { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.62 }, 0.16);
            }
        },
        { scope: rootRef },
    );

    return (
        <div ref={rootRef} className="mx-auto w-full max-w-6xl px-4 pt-8 pb-14 sm:px-6 sm:pt-10 lg:pt-10 lg:pb-20">
            <div className="flex flex-col gap-8 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-12 lg:gap-y-8">
                <div className="contents lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-8">
                    <div data-auth-hero className="order-1 lg:pt-2">
                        {hero}
                    </div>

                    {aside && (
                        <aside data-auth-aside className="order-3">
                            {aside}
                        </aside>
                    )}
                </div>

                <section
                    data-auth-card
                    className="order-2 rounded-3xl border border-border-hairline bg-surface-card p-6 shadow-[0_24px_60px_-32px_rgba(15,23,42,0.24)] sm:p-8 lg:order-none lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:p-8"
                >
                    <div data-auth-logo className="mb-5 flex justify-center sm:mb-6">
                        <BrandLockup className="h-9 w-auto text-brand-navy sm:h-10" />
                    </div>
                    <div data-auth-stagger>{children}</div>
                </section>
            </div>
        </div>
    );
}
