import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { useT } from '@/i18n/useT';
import type { Mission } from '@/types/models';

interface MissionTicketCardProps {
    mission: Mission;
}

export function MissionTicketCard({ mission }: MissionTicketCardProps) {
    const { t, pick } = useT();

    const title = pick(mission.title_id, mission.title_en);
    const summary = pick(mission.summary_id, mission.summary_en);
    const status = mission.participation_status;

    const statusBadge =
        status === 'approved' ? (
            <Badge variant="success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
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
        <article className="group relative flex flex-col overflow-hidden rounded-xl border border-border-hairline bg-surface-card transition-colors duration-100 hover:border-brand-blue/50 md:flex-row">
            {/* Main ticket body */}
            <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <CategoryBadge category={mission.category} />
                            <span className="font-mono text-xs font-semibold text-ink-muted">{mission.code}</span>
                        </div>
                        {statusBadge}
                    </div>

                    <h3 className="mt-3 font-display text-lg leading-snug font-bold text-brand-navy">
                        <Link
                            href={`/missions/${mission.slug}`}
                            className="hover:text-brand-blue focus-visible:underline"
                        >
                            {title}
                        </Link>
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{summary}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-brand-navy" aria-hidden="true" />
                        <span className="font-mono tabular-nums">{mission.estimated_minutes}</span> {t.common.minutes}
                    </span>
                    <span className="rounded bg-muted px-2 py-0.5 text-brand-navy">
                        {t.difficulties[mission.difficulty]}
                    </span>
                    <span className="inline-flex items-center gap-1">
                        {mission.verification_mode === 'admin_review' ? (
                            <>
                                <ShieldCheck className="h-3.5 w-3.5 text-accent-amber-ink" aria-hidden="true" />
                                <span className="text-accent-amber-ink">{t.common.reviewMode}</span>
                            </>
                        ) : (
                            <>
                                <Zap className="h-3.5 w-3.5 text-status-success-text" aria-hidden="true" />
                                <span className="text-status-success-text">{t.common.instantMode}</span>
                            </>
                        )}
                    </span>
                </div>
            </div>

            {/* Perforated stub */}
            <div className="ticket-divider-x relative flex items-center justify-between gap-4 bg-surface-bg/60 px-5 py-4 md:w-48 md:shrink-0 md:flex-col md:items-stretch md:justify-between md:border-t-0 md:border-l-[1.5px] md:border-dashed md:border-border-hairline md:p-5">
                {/* Subtle boarding-pass semicircular notches on desktop */}
                <span
                    aria-hidden="true"
                    className="hidden md:block absolute -top-2 -left-2 h-4 w-4 rounded-full border border-border-hairline bg-surface-bg"
                />
                <span
                    aria-hidden="true"
                    className="hidden md:block absolute -bottom-2 -left-2 h-4 w-4 rounded-full border border-border-hairline bg-surface-bg"
                />

                <div>
                    <div className="font-mono text-2xl font-semibold tracking-tight text-brand-navy tabular-nums">
                        +{mission.points}
                        <span className="ml-1 text-xs font-medium text-ink-muted">{t.common.points}</span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-ink-muted">{mission.stamp_code}</div>
                </div>

                <Button
                    asChild
                    variant={status === 'approved' ? 'outline' : 'primary'}
                    size="sm"
                    className="shrink-0 md:w-full"
                >
                    <Link href={`/missions/${mission.slug}`}>
                        {ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                </Button>
            </div>
        </article>
    );
}
