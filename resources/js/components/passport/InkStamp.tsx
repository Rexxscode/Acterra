import { Award, Compass, Cpu, Languages } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MissionCategory, StampBadgeType } from '@/types/models';

interface InkStampProps {
    stampCode: string;
    category: MissionCategory;
    verificationBadge: StampBadgeType;
    awardedAt?: string;
    animate?: boolean;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const STAMP_THEMES: Record<MissionCategory, { ring: string; ink: string; fill: string }> = {
    technology: {
        ring: 'border-brand-blue/80',
        ink: 'text-brand-blue',
        fill: 'bg-blue-50/75',
    },
    language: {
        ring: 'border-status-teal/80',
        ink: 'text-status-teal',
        fill: 'bg-teal-50/75',
    },
    leadership: {
        ring: 'border-brand-navy/85',
        ink: 'text-brand-navy',
        fill: 'bg-slate-100/80',
    },
};

export function InkStamp({
    stampCode,
    category,
    verificationBadge,
    awardedAt,
    animate = false,
    size = 'md',
    className,
}: InkStampProps) {
    const isGold = verificationBadge === 'verified_gold';
    const theme = isGold
        ? {
              ring: 'border-amber-600/90',
              ink: 'text-accent-amber-ink',
              fill: 'bg-accent-amber-soft/85',
          }
        : STAMP_THEMES[category];

    const sizeClasses =
        size === 'lg'
            ? 'h-40 w-40 p-2.5'
            : size === 'sm'
              ? 'h-28 w-28 p-2'
              : 'h-32 w-32 p-2.5';

    const Icon = isGold ? Award : category === 'technology' ? Cpu : category === 'language' ? Languages : Compass;
    const formattedDate = awardedAt
        ? new Date(awardedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }).toUpperCase()
        : '2026';

    const codeParts = stampCode.split('-');

    return (
        <div
            className={cn(
                'relative inline-flex select-none items-center justify-center rounded-full border-2 border-dashed',
                theme.ring,
                theme.fill,
                sizeClasses,
                animate ? 'animate-stamp-press' : '-rotate-4 transition-transform duration-150 hover:rotate-0',
                className,
            )}
            aria-label={`${stampCode} ${isGold ? 'Verified Gold Stamp' : 'Stamp'}`}
        >
            <div
                className={cn(
                    'flex h-full w-full flex-col items-center justify-center rounded-full border border-current/40 px-1.5 text-center',
                    theme.ink,
                )}
            >
                <span className="font-mono text-[8px] font-semibold tracking-wider uppercase opacity-80">
                    {isGold ? 'VERIFIED GOLD' : 'ACTERRA'}
                </span>
                <Icon className={cn('my-1 shrink-0', size === 'sm' ? 'h-4 w-4' : 'h-5 w-5')} aria-hidden="true" />
                <span className="flex flex-col font-mono text-[9.5px] leading-[1.15] font-bold tracking-tight uppercase">
                    {codeParts.map((part, idx) => (
                        <span key={`${part}-${idx}`}>{part}</span>
                    ))}
                </span>
                <span className="mt-1 font-mono text-[8.5px] tabular-nums opacity-75">{formattedDate}</span>
            </div>
        </div>
    );
}
