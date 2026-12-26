import { Plane } from 'lucide-react';
import type { CSSProperties } from 'react';
import { InkStamp } from '@/components/passport/InkStamp';
import { useT } from '@/i18n/useT';
import { cn } from '@/lib/utils';
import type { MissionCategory, StampBadgeType } from '@/types/models';

function floatStyle(duration: string, delay: string, rotate: string): CSSProperties {
    return {
        '--hero-float-duration': duration,
        '--hero-float-delay': delay,
        '--hero-float-rotate': rotate,
    } as CSSProperties;
}

const CATEGORY_DOT: Record<MissionCategory, string> = {
    technology: 'bg-brand-blue',
    language: 'bg-status-teal',
    leadership: 'bg-accent-amber',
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
    style: CSSProperties;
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
    style,
}: HeroTicketProps) {
    const { t } = useT();

    return (
        <div className={cn('hero-float absolute', className)} style={style}>
            <div className="relative">
                {/* Ticket body + perforated stub */}
                <div className="flex overflow-hidden rounded-xl border border-border-hairline/90 bg-surface-card/95 shadow-[0_26px_54px_-26px_rgba(16,38,76,0.5)] backdrop-blur-sm">
                    <div className="min-w-0 flex-1 px-3.5 py-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[8px] font-semibold tracking-[0.14em] text-ink-muted uppercase">
                                <span
                                    className={cn('h-1.5 w-1.5 rounded-full', CATEGORY_DOT[category])}
                                    aria-hidden="true"
                                />
                                {t.categories[category]}
                            </span>
                            <span className="font-mono text-[8px] text-ink-muted">{code}</span>
                        </div>

                        <p className="mt-1.5 font-display text-[13px] leading-snug font-semibold text-brand-navy">
                            {title}
                        </p>
                        <p className="mt-1 text-[10px] leading-relaxed text-ink-muted">
                            {difficulty} · {mode}
                        </p>

                        <div className="mt-2 flex items-center gap-2 border-t border-dashed border-border-hairline pt-1.5">
                            <span className="font-mono text-[11px] font-semibold text-brand-navy tabular-nums">
                                +{points}
                            </span>
                            <span className="text-[9px] text-ink-muted">{t.common.points}</span>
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
                        <span className="font-mono text-[7px] font-semibold tracking-[0.16em] text-ink-muted uppercase [writing-mode:vertical-rl]">
                            {t.nav.missions}
                        </span>
                        <span className="font-mono text-[7px] font-semibold text-brand-blue">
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

export function HeroFloatingScene() {
    const { t } = useT();

    return (
        <div aria-hidden="true" className="relative mx-auto h-[430px] w-full max-w-[410px] select-none">
            {/* Soft halo & expedition orbit */}
            <div className="absolute inset-8 rounded-full bg-white/35 blur-2xl dark:bg-brand-blue/10" />
            <div className="absolute inset-x-2 top-8 bottom-3 rounded-[48%] border border-dashed border-brand-blue/20" />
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

            {/* Technology mission ticket — standard stamp */}
            <HeroTicket
                code="ACT-TECH-04"
                category="technology"
                title={t.home.heroTicketTechTitle}
                difficulty={t.difficulties.beginner}
                mode={t.common.instantMode}
                points={120}
                stampCode="ACT-TECH-04"
                badge="standard"
                stampClass="scale-[0.62] -rotate-6"
                className="top-0 left-0 z-10 w-[248px]"
                style={floatStyle('7.2s', '0s', '-6deg')}
            />

            {/* Language mission ticket — standard stamp */}
            <HeroTicket
                code="ACT-LANG-02"
                category="language"
                title={t.home.heroTicketLangTitle}
                difficulty={t.difficulties.beginner}
                mode={t.common.instantMode}
                points={100}
                stampCode="ACT-LANG-02"
                badge="standard"
                stampClass="scale-[0.6] rotate-3"
                className="top-[132px] right-0 z-20 w-[242px]"
                style={floatStyle('5.8s', '0.35s', '4deg')}
            />

            {/* Leadership impact ticket — gold stamp */}
            <HeroTicket
                code="ACT-LEAD-03"
                category="leadership"
                title={t.home.heroTicketLeadTitle}
                difficulty={t.difficulties.intermediate}
                mode={t.common.reviewMode}
                points={250}
                stampCode="ACT-LEAD-03"
                badge="verified_gold"
                stampClass="scale-[0.66] -rotate-3"
                className="bottom-0 left-[18px] z-30 w-[268px]"
                style={floatStyle('6.6s', '0.7s', '-2deg')}
            />

            {/* Paper plane badge */}
            <div
                className="hero-float absolute right-1 bottom-5 z-40"
                style={floatStyle('5.4s', '0.4s', '-10deg')}
            >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border-hairline bg-surface-card/85 text-brand-blue shadow-[0_12px_26px_-16px_rgba(16,38,76,0.45)] backdrop-blur-md">
                    <Plane className="h-4 w-4" strokeWidth={1.6} />
                </span>
            </div>
        </div>
    );
}
