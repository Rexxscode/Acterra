import { InkStamp } from '@/components/passport/InkStamp';
import { useT } from '@/i18n/useT';
import { cn } from '@/lib/utils';
import type { HeroMission, MissionCategory, StampBadgeType } from '@/types/models';

const CATEGORY_DOT: Record<MissionCategory, string> = {
    technology: 'bg-brand-blue',
    language: 'bg-status-teal',
    leadership: 'bg-accent-amber',
};

const SLOT_CLASSES: Record<
    MissionCategory,
    { stampClass: string; className: string; angleClass: string }
> = {
    technology: {
        stampClass: 'scale-[0.62] -rotate-6',
        className: 'top-0 left-0 z-10 w-[248px]',
        angleClass: '-rotate-[5deg]',
    },
    language: {
        stampClass: 'scale-[0.6] rotate-3',
        className: 'top-[132px] right-0 z-20 w-[242px]',
        angleClass: 'rotate-[3deg]',
    },
    leadership: {
        stampClass: 'scale-[0.66] -rotate-3',
        className: 'bottom-0 left-[18px] z-30 w-[268px]',
        angleClass: '-rotate-[2deg]',
    },
};

function TicketBarcode({ seed, className }: { seed: string; className?: string }) {
    const widths = Array.from(seed).map((ch, idx) => ((ch.charCodeAt(0) + idx * 7) % 3) + 1);
    let x = 0;
    const bars = widths.slice(0, 14).map((w, idx) => {
        const barX = x;
        x += w + (idx % 2 === 0 ? 1.5 : 2.5);
        return { x: barX, w };
    });

    return (
        <svg
            aria-hidden="true"
            viewBox={`0 0 ${Math.max(x, 48)} 16`}
            className={cn('h-3 w-12 text-brand-navy/35', className)}
            fill="currentColor"
        >
            {bars.map((bar, idx) => (
                <rect key={idx} x={bar.x} y={0} width={bar.w} height={16} rx={0.4} />
            ))}
        </svg>
    );
}

interface HeroTicketProps {
    code: string;
    category: MissionCategory;
    title: string;
    difficulty: string;
    mode: string;
    points: number;
    stampCode: string;
    badge: StampBadgeType;
    stampClass: string;
    className: string;
    angleClass: string;
}

function HeroTicket({
    code,
    category,
    title,
    difficulty,
    mode,
    points,
    stampCode,
    badge,
    stampClass,
    className,
    angleClass,
}: HeroTicketProps) {
    const { t } = useT();

    return (
        <div className={cn('absolute', angleClass, className)}>
            <div className="relative">
                {/* Ticket body + perforated stub */}
                <div className="flex overflow-hidden rounded-xl border border-border-hairline bg-surface-card shadow-[0_8px_24px_rgba(16,38,76,0.12)]">
                    <div className="min-w-0 flex-1 px-3.5 py-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium text-ink-muted">
                                <span
                                    className={cn('h-1.5 w-1.5 rounded-full', CATEGORY_DOT[category])}
                                    aria-hidden="true"
                                />
                                {t.categories[category]}
                            </span>
                            <span className="font-mono text-[10px] text-ink-muted">{code}</span>
                        </div>

                        <p className="mt-1.5 font-display text-[13px] leading-snug font-medium text-brand-navy">
                            {title}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                            {difficulty} · {mode}
                        </p>

                        <div className="mt-2 flex items-center gap-2 border-t border-dashed border-border-hairline pt-1.5">
                            <span className="font-mono text-[11px] font-medium text-brand-navy tabular-nums">
                                +{points}
                            </span>
                            <span className="text-[10px] text-ink-muted">{t.common.points}</span>
                            <TicketBarcode seed={`${code}-${stampCode}`} className="ml-auto" />
                        </div>
                    </div>

                    {/* Perforated stub */}
                    <div className="relative flex w-11 shrink-0 flex-col items-center justify-between border-l border-dashed border-border-hairline bg-surface-bg/70 px-1 py-2.5">
                        <span
                            aria-hidden="true"
                            className="absolute -top-2 -left-2 h-4 w-4 rounded-full border border-border-hairline bg-surface-bg"
                        />
                        <span
                            aria-hidden="true"
                            className="absolute -bottom-2 -left-2 h-4 w-4 rounded-full border border-border-hairline bg-surface-bg"
                        />
                        <span className="font-mono text-[9px] font-medium text-ink-muted [writing-mode:vertical-rl]">
                            {t.nav.missions}
                        </span>
                        <span className="font-mono text-[9px] font-medium text-brand-blue">
                            {stampCode.split('-').at(-1)}
                        </span>
                    </div>
                </div>

                {/* Ink stamp pressed over the ticket corner */}
                <div
                    className={cn(
                        'pointer-events-none absolute -right-3 -bottom-4 origin-bottom-right',
                        stampClass,
                    )}
                >
                    <InkStamp
                        stampCode={stampCode}
                        category={category}
                        verificationBadge={badge}
                        size="sm"
                        tiltClass="rotate-0"
                        className="pointer-events-none"
                    />
                </div>
            </div>
        </div>
    );
}

export function HeroFloatingScene({ missions }: { missions: HeroMission[] }) {
    const { t, pick } = useT();

    return (
        <div aria-hidden="true" className="relative mx-auto h-[430px] w-full max-w-[410px] select-none">
            {/* Expedition route path */}
            <svg
                viewBox="0 0 410 430"
                fill="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
            >
                <path
                    d="M 36 360 C 108 314, 268 314, 356 96"
                    stroke="#2864DB"
                    strokeOpacity="0.28"
                    strokeWidth="1.5"
                    strokeDasharray="5 8"
                    strokeLinecap="round"
                />
                <circle cx="356" cy="96" r="4" fill="#2864DB" fillOpacity="0.35" />
                <circle cx="36" cy="360" r="3.5" fill="#F2A93B" fillOpacity="0.85" />
            </svg>

            {missions.map((mission) => {
                const slot = SLOT_CLASSES[mission.category];
                const badge: StampBadgeType =
                    mission.verification_mode === 'admin_review' ? 'verified_gold' : 'standard';

                return (
                    <HeroTicket
                        key={mission.code}
                        code={mission.code}
                        category={mission.category}
                        title={pick(mission.title_id, mission.title_en)}
                        difficulty={t.difficulties[mission.difficulty]}
                        mode={
                            mission.verification_mode === 'admin_review'
                                ? t.common.reviewMode
                                : t.common.instantMode
                        }
                        points={mission.points}
                        stampCode={mission.stamp_code}
                        badge={badge}
                        stampClass={slot.stampClass}
                        className={slot.className}
                        angleClass={slot.angleClass}
                    />
                );
            })}

            {/* Paper plane badge */}
            <div className="absolute right-1 bottom-5 z-40 -rotate-[10deg]">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border-hairline bg-surface-card shadow-[0_4px_12px_rgba(16,38,76,0.10)]">
                    <img src="/images/plane.png" alt="" draggable={false} className="h-4 w-auto object-contain" />
                </span>
            </div>
        </div>
    );
}
