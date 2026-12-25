import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useT } from '@/i18n/useT';
import { cn } from '@/lib/utils';
import type { MissionCategory, NewStampFlash, StampBadgeType } from '@/types/models';
import { InkStamp } from './InkStamp';

interface StampModalProps {
    stamp: NewStampFlash | null;
    onClose: () => void;
}

const RIPPLE_DOTS = Array.from({ length: 12 }, (_, index) => index * 30);
const POINTS_COUNTER_DELAY = 1000;
const POINTS_COUNTER_DURATION = 420;

function stampTone(category: MissionCategory, badge: StampBadgeType): string {
    if (badge === 'verified_gold') return 'text-accent-amber-ink';
    if (category === 'technology') return 'text-brand-blue';
    if (category === 'language') return 'text-status-teal';
    return 'text-brand-navy';
}

function StampCelebration({ stamp, onClose }: { stamp: NewStampFlash; onClose: () => void }) {
    const { t, pick } = useT();
    const [points, setPoints] = useState(() =>
        typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? stamp.points_awarded
            : 0,
    );

    useEffect(() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            setPoints(stamp.points_awarded);
            return;
        }

        let frame = 0;
        let started = false;
        setPoints(0);

        const tick = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(Math.max(elapsed / POINTS_COUNTER_DURATION, 0), 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setPoints(Math.round(stamp.points_awarded * eased));
            if (progress < 1) {
                frame = window.requestAnimationFrame(tick);
            }
        };

        let startTime = 0;
        const timer = window.setTimeout(() => {
            started = true;
            startTime = performance.now();
            frame = window.requestAnimationFrame(tick);
        }, POINTS_COUNTER_DELAY);

        return () => {
            window.clearTimeout(timer);
            if (started) {
                window.cancelAnimationFrame(frame);
            }
        };
    }, [stamp.points_awarded]);

    const tone = stampTone(stamp.category, stamp.verification_badge);

    return (
        <div className="flex flex-col items-center pt-1 pb-1 text-center">
            <div className={cn('stamp-stage relative flex h-56 w-full items-center justify-center', tone)}>
                <span
                    aria-hidden="true"
                    className="stamp-placeholder absolute h-40 w-40 rounded-full border-2 border-dashed border-ink-muted/30"
                />

                <svg
                    aria-hidden="true"
                    viewBox="0 0 200 200"
                    className="stamp-ripple pointer-events-none absolute h-52 w-52"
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

            <p className="stamp-title mt-1 max-w-sm text-base leading-snug text-ink-primary sm:text-lg">
                {pick(stamp.mission_title_id, stamp.mission_title_en)}
            </p>
            <p className={cn('stamp-points mt-2 font-mono text-lg font-medium tabular-nums', tone)}>
                +{points} {t.common.points}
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
