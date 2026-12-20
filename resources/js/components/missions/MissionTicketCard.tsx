import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { useT } from '@/i18n/useT';
import { cn } from '@/lib/utils';
import type { Mission } from '@/types/models';

interface MissionTicketCardProps {
    mission: Mission;
    headingLevel?: 'h2' | 'h3';
}

function TicketBarcode({ seed }: { seed: string }) {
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
            className="hidden h-4 w-28 text-brand-navy/35 md:block"
            fill="currentColor"
        >
            {bars.map((bar, idx) => (
                <rect key={idx} x={bar.x} y={0} width={bar.w} height={16} rx={0.4} />
            ))}
        </svg>
    );
}

export function MissionTicketCard({ mission, headingLevel = 'h3' }: MissionTicketCardProps) {
    const { t, pick } = useT();

    const title = pick(mission.title_id, mission.title_en);
    const summary = pick(mission.summary_id, mission.summary_en);
    const status = mission.participation_status;
    const Heading = headingLevel;

    const statusBadge =
        status === 'approved' ? (
            <Badge variant="success">
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                {t.statuses.approved}
            </Badge>
        ) : status === 'under_review' ? (
            <Badge variant="amber">{t.statuses.under_review}</Badge>
        ) : status === 'revision_requested' ? (
            <Badge variant="danger">{t.statuses.revision_requested}</Badge>
        ) : status === 'in_progress' ? (
            <Badge variant="blue">{t.statuses.in_progress}</Badge>
        ) : null;

    const ctaLabel =
        status === 'approved'
            ? t.missions.viewResult
            : status === 'in_progress' || status === 'revision_requested'
              ? t.missions.continueMission
              : t.missions.openMission;

    return (
        <article className="group relative flex flex-col overflow-hidden rounded-xl border border-border-hairline bg-surface-card transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brand-blue/50 focus-within:border-brand-blue md:flex-row">
            {/* Main ticket body */}
            <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <CategoryBadge category={mission.category} />
                            <span className="font-mono text-xs text-ink-muted">{mission.code}</span>
                        </div>
                        {statusBadge}
                    </div>

                    <Heading className="mt-3 font-display text-lg leading-snug font-semibold text-brand-navy">
                        <Link
                            href={`/missions/${mission.slug}`}
                            className="after:absolute after:inset-0 hover:text-brand-blue focus-visible:outline-none"
                        >
                            {title}
                        </Link>
                    </Heading>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">{summary}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-2">
                        <Clock className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                        <span className="font-mono tabular-nums">{mission.estimated_minutes}</span> {t.common.minutes}
                    </span>
                    <span className="rounded-md bg-muted px-2 py-0.5 font-medium text-brand-navy">
                        {t.difficulties[mission.difficulty]}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        {mission.verification_mode === 'admin_review' ? (
                            <>
                                <ShieldCheck className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                <span className="text-accent-amber-ink">{t.common.reviewMode}</span>
                            </>
                        ) : (
                            <>
                                <Zap className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                <span className="text-status-success-text">{t.common.instantMode}</span>
                            </>
                        )}
                    </span>
                </div>
            </div>

            {/* Perforated boarding-pass stub (signature detail) */}
            <div className="relative flex items-center justify-between gap-4 border-t border-dashed border-border-hairline bg-surface-bg/60 px-5 py-4 transition-colors duration-150 group-hover:border-brand-blue/40 md:w-52 md:shrink-0 md:flex-col md:items-stretch md:justify-between md:border-t-0 md:border-l md:p-5">
                {/* Mobile horizontal semicircular perforation notches */}
                <span
                    aria-hidden="true"
                    className="absolute -top-2 -left-2 h-4 w-4 rounded-full border border-border-hairline bg-surface-bg transition-colors duration-150 group-hover:border-brand-blue/40 md:hidden"
                />
                <span
                    aria-hidden="true"
                    className="absolute -top-2 -right-2 h-4 w-4 rounded-full border border-border-hairline bg-surface-bg transition-colors duration-150 group-hover:border-brand-blue/40 md:hidden"
                />

                {/* Desktop vertical semicircular perforation notches */}
                <span
                    aria-hidden="true"
                    className="hidden md:block absolute -top-2 -left-2 h-4 w-4 rounded-full border border-border-hairline bg-surface-bg transition-colors duration-150 group-hover:border-brand-blue/40"
                />
                <span
                    aria-hidden="true"
                    className="hidden md:block absolute -bottom-2 -left-2 h-4 w-4 rounded-full border border-border-hairline bg-surface-bg transition-colors duration-150 group-hover:border-brand-blue/40"
                />

                <div>
                    <div className="font-mono text-2xl font-medium tracking-tight text-brand-navy tabular-nums">
                        +{mission.points}
                        <span className="ml-1 font-sans text-xs text-ink-muted">{t.common.points}</span>
                    </div>
                    <div className="mt-1 font-mono text-xs text-ink-muted">{mission.stamp_code}</div>
                    <div className="mt-3">
                        <TicketBarcode seed={`${mission.code}-${mission.stamp_code}`} />
                    </div>
                </div>

                <span
                    aria-hidden="true"
                    className={cn(
                        'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors duration-150 md:min-h-9 md:w-full',
                        status === 'approved'
                            ? 'border border-border-hairline bg-surface-card text-brand-navy group-hover:bg-secondary'
                            : 'bg-brand-blue text-white group-hover:bg-brand-blue-hover',
                    )}
                >
                    {ctaLabel}
                    <ArrowRight
                        className="h-4 w-4 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
                </span>
            </div>
        </article>
    );
}
