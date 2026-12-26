import { Award, Compass, Cpu, Languages } from 'lucide-react';
import { useRef } from 'react';
import { useT } from '@/i18n/useT';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import type { MissionCategory, StampBadgeType } from '@/types/models';

interface InkStampProps {
    stampCode: string;
    category: MissionCategory;
    verificationBadge: StampBadgeType;
    awardedAt?: string;
    animate?: boolean;
    size?: 'sm' | 'md' | 'lg';
    tiltClass?: string;
    className?: string;
}

const STAMP_THEMES: Record<MissionCategory, { ring: string; ink: string; fill: string }> = {
    technology: {
        ring: 'border-brand-blue/75',
        ink: 'text-brand-blue',
        fill: 'bg-info-soft',
    },
    language: {
        ring: 'border-status-teal/75',
        ink: 'text-status-teal',
        fill: 'bg-status-teal-soft',
    },
    leadership: {
        ring: 'border-brand-navy/80',
        ink: 'text-brand-navy',
        fill: 'bg-secondary',
    },
};

export function InkStamp({
    stampCode,
    category,
    verificationBadge,
    awardedAt,
    animate = false,
    size = 'md',
    tiltClass = '-rotate-4',
    className,
}: InkStampProps) {
    const { t, locale } = useT();
    const stampRef = useRef<HTMLDivElement>(null);
    const isGold = verificationBadge === 'verified_gold';
    const theme = isGold
        ? {
              ring: 'border-accent-amber-ink/75',
              ink: 'text-accent-amber-ink',
              fill: 'bg-accent-amber-soft',
          }
        : STAMP_THEMES[category];

    const sizeClasses = size === 'lg' ? 'h-40 w-40 p-2' : size === 'sm' ? 'h-28 w-28 p-2' : 'h-32 w-32 p-2';

    const Icon = isGold ? Award : category === 'technology' ? Cpu : category === 'language' ? Languages : Compass;
    const formattedDate = awardedAt
        ? new Date(awardedAt)
              .toLocaleDateString(locale === 'en' ? 'en-GB' : 'id-ID', {
                  day: '2-digit',
                  month: 'short',
                  year: '2-digit',
              })
              .toUpperCase()
        : '2026';

    const codeParts = stampCode.split('-');

    useGSAP(
        () => {
            const el = stampRef.current;
            if (!el || !animate) return;

            if (prefersReducedMotion()) {
                gsap.set(el, { clearProps: 'transform,opacity' });
                return;
            }

            gsap.fromTo(
                el,
                { autoAlpha: 0, scale: 1.35 },
                {
                    autoAlpha: 1,
                    scale: 1,
                    duration: 0.42,
                    ease: 'back.out(1.4)',
                    delay: 0.12,
                    clearProps: 'opacity,visibility',
                },
            );
        },
        { dependencies: [animate, stampCode], scope: stampRef, revertOnUpdate: true },
    );

    return (
        <div
            ref={stampRef}
            role="img"
            data-stamp-animate={animate ? 'true' : undefined}
            className={cn(
                'relative inline-flex select-none items-center justify-center rounded-full border-2 border-dashed',
                theme.ring,
                theme.fill,
                sizeClasses,
                animate ? 'origin-center' : `${tiltClass} transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-0`,
                className,
            )}
            aria-label={`${stampCode} — ${isGold ? t.common.verifiedGold : t.common.standardStamp}`}
        >
            <div
                aria-hidden="true"
                className={cn(
                    'flex h-full w-full flex-col items-center justify-center rounded-full border border-current/40 px-2 text-center',
                    theme.ink,
                )}
            >
                <span className="font-mono text-[10px] font-medium tracking-wide uppercase">
                    {isGold ? t.common.verifiedGoldShort : 'ACTERRA'}
                </span>
                <Icon className="my-1 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span className="flex flex-col font-mono text-[10px] leading-tight font-semibold uppercase">
                    {codeParts.map((part, idx) => (
                        <span key={`${part}-${idx}`}>{part}</span>
                    ))}
                </span>
                <span className="mt-1 font-mono text-[10px] tabular-nums">{formattedDate}</span>
            </div>
        </div>
    );
}
