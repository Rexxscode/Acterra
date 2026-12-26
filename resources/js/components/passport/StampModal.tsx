import { Link } from '@inertiajs/react';
import { useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useT } from '@/i18n/useT';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import type { MissionCategory, NewStampFlash, StampBadgeType } from '@/types/models';
import { InkStamp } from './InkStamp';

interface StampModalProps {
    stamp: NewStampFlash | null;
    onClose: () => void;
}

const RIPPLE_DOTS = Array.from({ length: 12 }, (_, index) => index * 30);

function stampTone(category: MissionCategory, badge: StampBadgeType): string {
    if (badge === 'verified_gold') return 'text-accent-amber-ink';
    if (category === 'technology') return 'text-brand-blue';
    if (category === 'language') return 'text-status-teal';
    return 'text-brand-navy';
}

function StampCelebration({ stamp, onClose }: { stamp: NewStampFlash; onClose: () => void }) {
    const { t, pick } = useT();
    const rootRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const root = rootRef.current;
            if (!root) return;

            const placeholder = root.querySelector<HTMLElement>('[data-stamp-placeholder]');
            const ripple = root.querySelector<HTMLElement>('[data-stamp-ripple]');
            const title = root.querySelector<HTMLElement>('[data-stamp-title]');
            const points = root.querySelector<HTMLElement>('[data-stamp-points]');

            if (prefersReducedMotion()) {
                gsap.set([placeholder, ripple].filter(Boolean) as Element[], { display: 'none' });
                gsap.set([title, points].filter(Boolean) as Element[], { autoAlpha: 1, clearProps: 'transform,filter' });
                return;
            }

            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

            if (placeholder) {
                tl.fromTo(
                    placeholder,
                    { autoAlpha: 0, scale: 0.96 },
                    { autoAlpha: 1, scale: 1, duration: 0.12 },
                )
                    .to(placeholder, { autoAlpha: 1, scale: 1, duration: 0.43 })
                    .to(placeholder, { autoAlpha: 0, scale: 1.02, duration: 0.13 });
            }

            if (ripple) {
                tl.fromTo(ripple, { autoAlpha: 0, scale: 0.82 }, { autoAlpha: 0.55, scale: 1, duration: 0.25 }, 0.54).to(
                    ripple,
                    { autoAlpha: 0, scale: 1.28, duration: 0.65 },
                    0.79,
                );
            }

            if (title) {
                tl.fromTo(
                    title,
                    { autoAlpha: 0, y: 8, filter: 'blur(4px)' },
                    { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.52, clearProps: 'transform,filter' },
                    0.76,
                );
            }

            if (points) {
                tl.fromTo(
                    points,
                    { autoAlpha: 0, y: 6 },
                    { autoAlpha: 1, y: 0, duration: 0.42, clearProps: 'transform' },
                    1,
                );
            }

            return () => {
                tl.kill();
            };
        },
        { scope: rootRef, revertOnUpdate: true },
    );

    useGSAP(
        () => {
            const pointsEl = rootRef.current?.querySelector<HTMLElement>('[data-stamp-points]');
            if (!pointsEl) return;

            if (prefersReducedMotion()) {
                pointsEl.textContent = String(stamp.points_awarded);
                return;
            }

            const counter = { value: 0 };
            pointsEl.textContent = '0';
            const tween = gsap.to(counter, {
                value: stamp.points_awarded,
                duration: 0.42,
                delay: 1,
                ease: 'power3.out',
                onUpdate: () => {
                    pointsEl.textContent = String(Math.round(counter.value));
                },
            });

            return () => {
                tween.kill();
            };
        },
        { dependencies: [stamp.points_awarded], scope: rootRef, revertOnUpdate: true },
    );

    const tone = stampTone(stamp.category, stamp.verification_badge);

    return (
        <div ref={rootRef} className="flex flex-col items-center pt-1 pb-1 text-center">
            <div className={cn('relative flex h-56 w-full items-center justify-center', tone)}>
                <span
                    aria-hidden="true"
                    data-stamp-placeholder
                    className="absolute h-40 w-40 rounded-full border-2 border-dashed border-ink-muted/30"
                />

                <svg
                    aria-hidden="true"
                    viewBox="0 0 200 200"
                    data-stamp-ripple
                    className="pointer-events-none absolute h-52 w-52"
                    fill="none"
                >
                    <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="1.2" />
                    {RIPPLE_DOTS.map((angle) => {
                        const rad = (angle * Math.PI) / 180;
                        return (
                            <circle
                                key={angle}
                                cx={100 + Math.cos(rad) * 92}
                                cy={100 + Math.sin(rad) * 92}
                                r="1.8"
                                fill="currentColor"
                            />
                        );
                    })}
                </svg>

                <InkStamp
                    stampCode={stamp.stamp_code}
                    category={stamp.category}
                    verificationBadge={stamp.verification_badge}
                    animate
                    size="lg"
                />
            </div>

            <p
                data-stamp-title
                className="mt-1 max-w-sm text-base leading-snug text-ink-primary sm:text-lg"
            >
                {pick(stamp.mission_title_id, stamp.mission_title_en)}
            </p>
            <p className={cn('mt-2 font-mono text-lg font-medium tabular-nums', tone)}>
                +<span data-stamp-points>{prefersReducedMotion() ? stamp.points_awarded : 0}</span> {t.common.points}
            </p>

            <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
                <Button asChild variant="navy" onClick={onClose}>
                    <Link href="/passport">{t.passport.newStampCta}</Link>
                </Button>
                <Button variant="outline" onClick={onClose}>
                    {t.common.close}
                </Button>
            </div>
        </div>
    );
}

export function StampModal({ stamp, onClose }: StampModalProps) {
    const { t } = useT();

    if (!stamp) {
        return null;
    }

    return (
        <Modal
            open={Boolean(stamp)}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
            title={t.passport.newStampTitle}
        >
            <StampCelebration
                key={`${stamp.stamp_code}-${stamp.mission_title_id}`}
                stamp={stamp}
                onClose={onClose}
            />
        </Modal>
    );
}
