import { Head, router, useForm } from '@inertiajs/react';
import {
    Award,
    CheckCircle2,
    ClipboardCheck,
    ExternalLink,
    Plus,
    RotateCcw,
    TrendingUp,
    Users,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { Modal } from '@/components/ui/Modal';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { MissionCategory, MissionDifficulty, VerificationMode } from '@/types/models';

interface PendingSubmission {
    id: number;
    reflection_text: string;
    evidence_url: string | null;
    attachment_path: string | null;
    created_at: string;
    explorer: {
        name: string;
        school_name: string;
        country_code: string;
        explorer_code: string;
    };
    mission: {
        code: string;
        slug: string;
        category: MissionCategory;
        title_id: string;
        title_en: string;
        points: number;
        stamp_code: string;
    };
}

interface AdminMissionRow {
    id: number;
    code: string;
    slug: string;
    category: MissionCategory;
    difficulty: MissionDifficulty;
    estimated_minutes: number;
    points: number;
    verification_mode: VerificationMode;
    title_id: string;
    title_en: string;
    status: 'draft' | 'published' | 'archived';
    participations_count: number;
}

interface AdminDashboardProps {
    kpis: {
        activeExplorers: number;
        pendingReviews: number;
        verifiedStamps: number;
        fastestTeamName: string;
        fastestTeamGrowth: number;
    };
    pendingSubmissions: PendingSubmission[];
    popularMissions: Array<{
        id: number;
        code: string;
        slug: string;
        category: MissionCategory;
        title_id: string;
        title_en: string;
        participations_count: number;
        stamps_count: number;
    }>;
    allMissions: AdminMissionRow[];
    logs: Array<{
        id: number;
        action: string;
        actor_name: string;
        meta: Record<string, string | number>;
        created_at: string;
    }>;
}

export default function AdminDashboard({
    kpis,
    pendingSubmissions,
    popularMissions,
    allMissions,
    logs,
}: AdminDashboardProps) {
    const { t, locale, pick } = useT();
    const dateLocale = locale === 'en' ? 'en-GB' : 'id-ID';

    const statusLabel = (status: string) =>
        status === 'published'
            ? t.admin.statusPublished
            : status === 'archived'
              ? t.admin.statusArchived
              : t.admin.statusDraft;

    const formatLogAction = (action: string, meta: Record<string, string | number>): string => {
        const mission = meta.mission ? ` (${meta.mission})` : '';
        const team = meta.team ? ` "${meta.team}"` : '';
        const localizedStatus = meta.status ? statusLabel(String(meta.status)) : '';
        const map: Record<string, [string, string]> = {
            'submission.approved': [
                `Menyetujui bukti${mission} & menerbitkan Stempel Emas`,
                `Approved evidence${mission} & issued Gold Stamp`,
            ],
            'submission.revision_requested': [
                `Meminta revisi bukti${mission}`,
                `Requested evidence revision${mission}`,
            ],
            'submission.submitted': [
                `Mengirim bukti aksi${mission} untuk ditinjau`,
                `Submitted action proof${mission} for review`,
            ],
            'mission.completed_instant': [
                `Menyelesaikan misi instan${mission}`,
                `Completed instant mission${mission}`,
            ],
            'mission.created': [
                `Menerbitkan misi baru (${meta.code ?? ''})`,
                `Published new mission (${meta.code ?? ''})`,
            ],
            'mission.status_changed': [
                `Mengubah status misi (${meta.code ?? ''}): ${localizedStatus}`,
                `Updated mission (${meta.code ?? ''}): ${localizedStatus}`,
            ],
            'team.joined': [`Bergabung ke tim${team}`, `Joined team${team}`],
            'team.left': [`Keluar dari tim${team}`, `Left team${team}`],
            'team.created': [`Membentuk tim baru${team}`, `Created team${team}`],
        };
        const pair = map[action];
        return pair ? pick(pair[0], pair[1]) : action;
    };

    const [tab, setTab] = useState<'reviews' | 'overview' | 'missions'>(
        pendingSubmissions.length > 0 ? 'reviews' : 'overview',
    );
    const [feedbackById, setFeedbackById] = useState<Record<number, string>>({});
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [confirmApproveSub, setConfirmApproveSub] = useState<PendingSubmission | null>(null);
    const [confirmToggleMission, setConfirmToggleMission] = useState<AdminMissionRow | null>(null);
    const [busyKey, setBusyKey] = useState<string | null>(null);

    const missionForm = useForm({
        category: 'technology' as MissionCategory,
        difficulty: 'beginner' as MissionDifficulty,
        estimated_minutes: 20,
        points: 100,
        verification_mode: 'instant' as VerificationMode,
        title_id: '',
        title_en: '',
        summary_id: '',
        summary_en: '',
        step_1_id: '',
        step_1_en: '',
        step_2_id: '',
        step_2_en: '',
    });

    const decide = (submissionId: number, decision: 'approve' | 'request_revision') => {
        setBusyKey(`${decision}-${submissionId}`);
        router.post(
            `/admin/reviews/${submissionId}`,
            {
                decision,
                reviewer_feedback: feedbackById[submissionId] ?? '',
            },
            {
                preserveScroll: true,
                onFinish: () => {
                    setBusyKey(null);
                    setConfirmApproveSub(null);
                },
            },
        );
    };

    const executeToggleStatus = (mission: AdminMissionRow) => {
        setBusyKey(`toggle-${mission.id}`);
        router.patch(
            `/admin/missions/${mission.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setBusyKey(null);
                    setConfirmToggleMission(null);
                },
            },
        );
    };

    const submitNewMission = (e: FormEvent) => {
        e.preventDefault();
        missionForm.post('/admin/missions', {
            onSuccess: () => {
                setCreateModalOpen(false);
                missionForm.reset();
            },
        });
    };

    return (
        <AppLayout>
            <Head title={t.admin.title} />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="font-display text-3xl font-extrabold text-brand-navy">{t.admin.title}</h1>
                        <p className="mt-1.5 text-sm text-ink-muted">{t.admin.subtitle}</p>
                    </div>
                    <Button type="button" variant="primary" size="sm" onClick={() => setCreateModalOpen(true)}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {t.admin.createMissionBtn}
                    </Button>
                </header>

                {/* 4 KPI Telemetry Cards — compact 2x2 grid on mobile so queue stays visible */}
                <section className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label={t.admin.kpiLabel}>
                    <div className="rounded-xl border border-border-hairline bg-surface-card p-4 sm:p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                            <span>{t.admin.kpiActiveExplorers}</span>
                            <Users className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden="true" />
                        </div>
                        <div className="mt-2 font-mono text-2xl font-bold text-brand-navy tabular-nums sm:text-3xl">
                            {kpis.activeExplorers}
                        </div>
                    </div>

                    <div className="rounded-xl border border-accent-amber/60 bg-accent-amber-soft/55 p-4 sm:p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-accent-amber-ink">
                            <span>{t.admin.kpiPendingReviews}</span>
                            <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </div>
                        <div className="mt-2 font-mono text-2xl font-bold text-brand-navy tabular-nums sm:text-3xl">
                            {kpis.pendingReviews}
                        </div>
                    </div>

                    <div className="rounded-xl border border-border-hairline bg-surface-card p-4 sm:p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                            <span>{t.admin.kpiVerifiedStamps}</span>
                            <Award className="h-4 w-4 shrink-0 text-status-success-text" aria-hidden="true" />
                        </div>
                        <div className="mt-2 font-mono text-2xl font-bold text-brand-navy tabular-nums sm:text-3xl">
                            {kpis.verifiedStamps}
                        </div>
                    </div>

                    <div className="rounded-xl border border-brand-navy bg-brand-navy p-4 text-white sm:p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-flap-muted">
                            <span>{t.admin.kpiFastestTeam}</span>
                            <TrendingUp className="h-4 w-4 shrink-0 text-status-live" aria-hidden="true" />
                        </div>
                        <div className="mt-2 truncate font-display text-base font-extrabold text-white sm:text-lg">
                            {kpis.fastestTeamName}
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-semibold text-accent-amber tabular-nums">
                            +{kpis.fastestTeamGrowth} {t.common.points} ({t.teams.growth7d})
                        </div>
                    </div>
                </section>

                {/* Admin Tabs — single scrollable row on mobile */}
                <div
                    className="mt-6 flex gap-2 overflow-x-auto border-b border-border-hairline pb-3"
                    role="tablist"
                    aria-label={t.admin.tabsLabel}
                >
                    <button
                        id="admin-tab-reviews"
                        type="button"
                        role="tab"
                        aria-selected={tab === 'reviews'}
                        aria-controls="admin-panel-reviews"
                        onClick={() => setTab('reviews')}
                        className={cn(
                            'inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer',
                            tab === 'reviews'
                                ? 'bg-brand-navy text-white'
                                : 'border border-border-hairline bg-surface-card text-ink-muted hover:bg-secondary',
                        )}
                    >
                        {t.admin.tabReviews}
                        <span className="rounded-full bg-accent-amber px-2 py-0.5 font-mono text-xs font-bold text-brand-navy tabular-nums">
                            {pendingSubmissions.length}
                        </span>
                    </button>
                    <button
                        id="admin-tab-overview"
                        type="button"
                        role="tab"
                        aria-selected={tab === 'overview'}
                        aria-controls="admin-panel-overview"
                        onClick={() => setTab('overview')}
                        className={cn(
                            'min-h-[44px] shrink-0 rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer',
                            tab === 'overview'
                                ? 'bg-brand-navy text-white'
                                : 'border border-border-hairline bg-surface-card text-ink-muted hover:bg-secondary',
                        )}
                    >
                        {t.admin.tabOverview}
                    </button>
                    <button
                        id="admin-tab-missions"
                        type="button"
                        role="tab"
                        aria-selected={tab === 'missions'}
                        aria-controls="admin-panel-missions"
                        onClick={() => setTab('missions')}
                        className={cn(
                            'min-h-[44px] shrink-0 rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer',
                            tab === 'missions'
                                ? 'bg-brand-navy text-white'
                                : 'border border-border-hairline bg-surface-card text-ink-muted hover:bg-secondary',
                        )}
                    >
                        {t.admin.tabMissions}
                    </button>
                </div>

                {/* Tab 1: Evidence Review Queue */}
                {tab === 'reviews' && (
                    <section
                        id="admin-panel-reviews"
                        role="tabpanel"
                        aria-labelledby="admin-tab-reviews"
                        className="mt-6 space-y-4"
                    >
                        {pendingSubmissions.length === 0 ? (
                            <div className="rounded-xl border border-border-hairline bg-surface-card p-10 text-center">
                                <CheckCircle2 className="mx-auto h-8 w-8 text-status-success-text" aria-hidden="true" />
                                <p className="mt-2 text-sm font-medium text-ink-muted">{t.admin.reviewQueueEmpty}</p>
                            </div>
                        ) : (
                            pendingSubmissions.map((sub) => {
                                const feedbackValue = feedbackById[sub.id] ?? '';
                                const hasFeedback = feedbackValue.trim().length > 0;
                                const isSubmittingRow =
                                    busyKey === `approve-${sub.id}` || busyKey === `request_revision-${sub.id}`;

                                return (
                                    <article
                                        key={sub.id}
                                        className="rounded-xl border border-border-hairline bg-surface-card p-6"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <CategoryBadge category={sub.mission.category} />
                                                    <span className="font-mono text-xs font-semibold text-ink-muted">
                                                        {sub.mission.code}
                                                    </span>
                                                    <Badge variant="gold">
                                                        +{sub.mission.points} {t.common.points}
                                                    </Badge>
                                                </div>
                                                <h2 className="mt-2 font-display text-lg font-extrabold text-brand-navy">
                                                    {pick(sub.mission.title_id, sub.mission.title_en)}
                                                </h2>
                                                <p className="text-xs font-medium text-ink-muted">
                                                    {sub.explorer.name} ({sub.explorer.explorer_code}) ·{' '}
                                                    {sub.explorer.school_name} ({sub.explorer.country_code})
                                                </p>
                                            </div>
                                            <span className="font-mono text-xs text-ink-muted tabular-nums">
                                                {new Date(sub.created_at).toLocaleString(dateLocale, {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </span>
                                        </div>

                                        {/* Flattened evidence section — hairline dividers, no nested box */}
                                        <div className="mt-4 border-y border-border-hairline py-4">
                                            <p className="text-sm leading-relaxed text-ink-body">{sub.reflection_text}</p>
                                            {(sub.evidence_url || sub.attachment_path) && (
                                                <div className="mt-3 flex flex-wrap gap-4">
                                                    {sub.evidence_url && (
                                                        <a
                                                            href={sub.evidence_url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex min-h-[40px] items-center gap-1 text-xs font-semibold text-brand-blue hover:underline"
                                                        >
                                                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                            {sub.evidence_url}
                                                        </a>
                                                    )}
                                                    {sub.attachment_path && (
                                                        <a
                                                            href={sub.attachment_path}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex min-h-[40px] items-center gap-1 text-xs font-semibold text-status-teal hover:underline"
                                                        >
                                                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                            {t.common.attachment}
                                                        </a>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                                            <input
                                                type="text"
                                                value={feedbackValue}
                                                onChange={(e) =>
                                                    setFeedbackById((prev) => ({ ...prev, [sub.id]: e.target.value }))
                                                }
                                                placeholder={t.admin.feedbackPlaceholder}
                                                aria-label={t.admin.feedbackPlaceholder}
                                                className="min-h-[44px] flex-1 rounded-lg border border-input bg-surface-card px-3.5 text-sm"
                                            />
                                            <div className="flex flex-wrap gap-2">
                                                <Button
                                                    type="button"
                                                    variant="success"
                                                    size="sm"
                                                    disabled={isSubmittingRow}
                                                    onClick={() => setConfirmApproveSub(sub)}
                                                >
                                                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                                    {busyKey === `approve-${sub.id}`
                                                        ? t.common.processing
                                                        : t.admin.approveBtn}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={!hasFeedback || isSubmittingRow}
                                                    onClick={() => decide(sub.id, 'request_revision')}
                                                >
                                                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                                                    {busyKey === `request_revision-${sub.id}`
                                                        ? t.common.processing
                                                        : t.admin.reviseBtn}
                                                </Button>
                                            </div>
                                        </div>
                                        {!hasFeedback && (
                                            <p className="mt-2 text-xs text-ink-muted">{t.admin.feedbackRequiredHint}</p>
                                        )}
                                    </article>
                                );
                            })
                        )}
                    </section>
                )}

                {/* Tab 2: Overview (Popular Missions + Activity Logs) */}
                {tab === 'overview' && (
                    <div
                        id="admin-panel-overview"
                        role="tabpanel"
                        aria-labelledby="admin-tab-overview"
                        className="mt-6 grid gap-6 lg:grid-cols-12"
                    >
                        <section className="rounded-xl border border-border-hairline bg-surface-card p-6 lg:col-span-7">
                            <h2 className="font-display text-base font-extrabold text-brand-navy">
                                {t.admin.popularMissionsTitle}
                            </h2>
                            <ul className="mt-4 divide-y divide-border-hairline">
                                {popularMissions.map((m) => (
                                    <li key={m.id} className="flex items-center justify-between gap-3 py-3">
                                        <div>
                                            <span className="font-mono text-xs font-semibold text-ink-muted">
                                                {m.code}
                                            </span>
                                            <p className="text-sm font-bold text-brand-navy">
                                                {pick(m.title_id, m.title_en)}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                                            <span className="font-semibold text-brand-blue">
                                                {m.participations_count} {t.admin.activeCountLabel}
                                            </span>
                                            <span className="font-semibold text-status-success-text">
                                                {m.stamps_count} {t.common.stamps}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="rounded-xl border border-border-hairline bg-surface-card p-6 lg:col-span-5">
                            <h2 className="font-display text-base font-extrabold text-brand-navy">
                                {t.admin.recentLogsTitle}
                            </h2>
                            <ol className="mt-4 divide-y divide-border-hairline">
                                {logs.map((log) => (
                                    <li key={log.id} className="py-3 text-xs">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-semibold text-brand-navy">{log.actor_name}</span>
                                            <span className="font-mono text-xs text-ink-muted tabular-nums">
                                                {new Date(log.created_at).toLocaleDateString(dateLocale, {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-xs text-ink-muted">
                                            {formatLogAction(log.action, log.meta)}
                                        </p>
                                    </li>
                                ))}
                            </ol>
                        </section>
                    </div>
                )}

                {/* Tab 3: Manage Missions (Flattened Divider List on Mobile + Table on Desktop) */}
                {tab === 'missions' && (
                    <section
                        id="admin-panel-missions"
                        role="tabpanel"
                        aria-labelledby="admin-tab-missions"
                        className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-4 sm:p-5"
                    >
                        {/* Mobile stacked rows (< md) — hairline dividers, zero nested cards */}
                        <ul className="divide-y divide-border-hairline md:hidden">
                            {allMissions.map((m) => (
                                <li key={m.id} className="py-4 first:pt-1 last:pb-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-xs font-semibold text-ink-muted">{m.code}</span>
                                        <Badge variant={m.status === 'published' ? 'success' : 'neutral'}>
                                            {statusLabel(m.status)}
                                        </Badge>
                                    </div>
                                    <p className="mt-1.5 font-display text-sm font-bold text-brand-navy">
                                        {pick(m.title_id, m.title_en)}
                                    </p>
                                    <div className="mt-3 flex items-center justify-between gap-2">
                                        <CategoryBadge category={m.category} />
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            disabled={busyKey === `toggle-${m.id}`}
                                            onClick={() => setConfirmToggleMission(m)}
                                        >
                                            {busyKey === `toggle-${m.id}`
                                                ? t.common.processing
                                                : m.status === 'published'
                                                  ? t.admin.actionArchive
                                                  : t.admin.actionPublish}
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        {/* Desktop clean table (>= md) */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border-hairline text-xs text-ink-muted">
                                        <th className="pr-3 pb-3 font-semibold">{t.admin.colCode}</th>
                                        <th className="px-3 pb-3 font-semibold">{t.admin.colMission}</th>
                                        <th className="px-3 pb-3 font-semibold">{t.admin.colPillar}</th>
                                        <th className="px-3 pb-3 font-semibold">{t.admin.colStatus}</th>
                                        <th className="pl-3 pb-3 text-right font-semibold">{t.admin.colAction}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-hairline">
                                    {allMissions.map((m) => (
                                        <tr key={m.id}>
                                            <td className="py-3 pr-3 font-mono text-xs font-semibold text-ink-muted">
                                                {m.code}
                                            </td>
                                            <td className="px-3 py-3 font-semibold text-brand-navy">
                                                {pick(m.title_id, m.title_en)}
                                            </td>
                                            <td className="px-3 py-3">
                                                <CategoryBadge category={m.category} />
                                            </td>
                                            <td className="px-3 py-3">
                                                <Badge variant={m.status === 'published' ? 'success' : 'neutral'}>
                                                    {statusLabel(m.status)}
                                                </Badge>
                                            </td>
                                            <td className="py-3 pl-3 text-right">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={busyKey === `toggle-${m.id}`}
                                                    onClick={() => setConfirmToggleMission(m)}
                                                >
                                                    {busyKey === `toggle-${m.id}`
                                                        ? t.common.processing
                                                        : m.status === 'published'
                                                          ? t.admin.actionArchive
                                                          : t.admin.actionPublish}
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}
            </div>

            {/* Confirm Approve Submission Modal */}
            <Modal
                open={Boolean(confirmApproveSub)}
                onOpenChange={(open) => {
                    if (!open) setConfirmApproveSub(null);
                }}
                title={t.admin.confirmApproveTitle}
                description={t.admin.confirmApproveDesc}
            >
                {confirmApproveSub && (
                    <div className="space-y-4">
                        <p className="text-sm font-semibold text-brand-navy">
                            {confirmApproveSub.explorer.name} —{' '}
                            {pick(confirmApproveSub.mission.title_id, confirmApproveSub.mission.title_en)}
                        </p>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setConfirmApproveSub(null)}
                            >
                                {t.common.cancel}
                            </Button>
                            <Button
                                type="button"
                                variant="success"
                                size="sm"
                                disabled={busyKey !== null}
                                onClick={() => decide(confirmApproveSub.id, 'approve')}
                            >
                                {busyKey ? t.common.processing : t.common.confirm}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Confirm Toggle Mission Status Modal */}
            <Modal
                open={Boolean(confirmToggleMission)}
                onOpenChange={(open) => {
                    if (!open) setConfirmToggleMission(null);
                }}
                title={
                    confirmToggleMission?.status === 'published'
                        ? t.admin.confirmArchiveTitle
                        : t.admin.confirmPublishTitle
                }
                description={
                    confirmToggleMission?.status === 'published'
                        ? t.admin.confirmArchiveDesc
                        : t.admin.confirmPublishDesc
                }
            >
                {confirmToggleMission && (
                    <div className="space-y-4">
                        <p className="text-sm font-semibold text-brand-navy">
                            {confirmToggleMission.code} —{' '}
                            {pick(confirmToggleMission.title_id, confirmToggleMission.title_en)}
                        </p>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setConfirmToggleMission(null)}
                            >
                                {t.common.cancel}
                            </Button>
                            <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                disabled={busyKey !== null}
                                onClick={() => executeToggleStatus(confirmToggleMission)}
                            >
                                {busyKey ? t.common.processing : t.common.confirm}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Create New Bilingual Mission Modal — Fully Labeled, Grouped, Accessible & Error-Aware */}
            <Modal
                open={createModalOpen}
                onOpenChange={setCreateModalOpen}
                title={t.admin.createMissionBtn}
                className="max-w-xl"
            >
                <form onSubmit={submitNewMission} className="space-y-5">
                    <fieldset className="space-y-3">
                        <legend className="font-display text-xs font-bold tracking-wide text-ink-muted uppercase">
                            {t.admin.sectionSettings}
                        </legend>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="mission_category"
                                    className="block text-xs font-semibold text-brand-navy"
                                >
                                    {t.admin.labelCategory}
                                </label>
                                <select
                                    id="mission_category"
                                    value={missionForm.data.category}
                                    onChange={(e) => missionForm.setData('category', e.target.value as MissionCategory)}
                                    className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm font-medium"
                                >
                                    <option value="technology">{t.categories.technology}</option>
                                    <option value="language">{t.categories.language}</option>
                                    <option value="leadership">{t.categories.leadership}</option>
                                </select>
                                {missionForm.errors.category && (
                                    <p role="alert" className="mt-1 text-xs text-destructive">
                                        {missionForm.errors.category}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label
                                    htmlFor="mission_difficulty"
                                    className="block text-xs font-semibold text-brand-navy"
                                >
                                    {t.admin.labelDifficulty}
                                </label>
                                <select
                                    id="mission_difficulty"
                                    value={missionForm.data.difficulty}
                                    onChange={(e) =>
                                        missionForm.setData('difficulty', e.target.value as MissionDifficulty)
                                    }
                                    className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm font-medium"
                                >
                                    <option value="beginner">{t.difficulties.beginner}</option>
                                    <option value="intermediate">{t.difficulties.intermediate}</option>
                                    <option value="advanced">{t.difficulties.advanced}</option>
                                </select>
                                {missionForm.errors.difficulty && (
                                    <p role="alert" className="mt-1 text-xs text-destructive">
                                        {missionForm.errors.difficulty}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="mission_minutes"
                                    className="block text-xs font-semibold text-brand-navy"
                                >
                                    {t.admin.labelMinutes}
                                </label>
                                <input
                                    id="mission_minutes"
                                    type="number"
                                    min={5}
                                    required
                                    aria-invalid={Boolean(missionForm.errors.estimated_minutes)}
                                    value={missionForm.data.estimated_minutes}
                                    onChange={(e) => missionForm.setData('estimated_minutes', Number(e.target.value))}
                                    className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm tabular-nums"
                                />
                                {missionForm.errors.estimated_minutes && (
                                    <p role="alert" className="mt-1 text-xs text-destructive">
                                        {missionForm.errors.estimated_minutes}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="mission_points" className="block text-xs font-semibold text-brand-navy">
                                    {t.admin.labelPoints}
                                </label>
                                <input
                                    id="mission_points"
                                    type="number"
                                    min={50}
                                    step={50}
                                    required
                                    aria-invalid={Boolean(missionForm.errors.points)}
                                    value={missionForm.data.points}
                                    onChange={(e) => missionForm.setData('points', Number(e.target.value))}
                                    className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm tabular-nums"
                                />
                                {missionForm.errors.points && (
                                    <p role="alert" className="mt-1 text-xs text-destructive">
                                        {missionForm.errors.points}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="mission_mode" className="block text-xs font-semibold text-brand-navy">
                                    {t.admin.labelMode}
                                </label>
                                <select
                                    id="mission_mode"
                                    value={missionForm.data.verification_mode}
                                    onChange={(e) =>
                                        missionForm.setData('verification_mode', e.target.value as VerificationMode)
                                    }
                                    className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm font-medium"
                                >
                                    <option value="instant">{t.common.instantMode}</option>
                                    <option value="admin_review">{t.common.reviewMode}</option>
                                </select>
                                {missionForm.errors.verification_mode && (
                                    <p role="alert" className="mt-1 text-xs text-destructive">
                                        {missionForm.errors.verification_mode}
                                    </p>
                                )}
                            </div>
                        </div>
                    </fieldset>

                    <fieldset className="space-y-3 border-t border-border-hairline pt-4">
                        <legend className="font-display text-xs font-bold tracking-wide text-ink-muted uppercase">
                            {t.admin.sectionId}
                        </legend>
                        <div>
                            <label htmlFor="mission_title_id" className="block text-xs font-semibold text-brand-navy">
                                {t.admin.labelTitleId}
                            </label>
                            <input
                                id="mission_title_id"
                                type="text"
                                required
                                aria-invalid={Boolean(missionForm.errors.title_id)}
                                value={missionForm.data.title_id}
                                onChange={(e) => missionForm.setData('title_id', e.target.value)}
                                className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                            />
                            {missionForm.errors.title_id && (
                                <p role="alert" className="mt-1 text-xs text-destructive">
                                    {missionForm.errors.title_id}
                                </p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="mission_summary_id" className="block text-xs font-semibold text-brand-navy">
                                {t.admin.labelSummaryId}
                            </label>
                            <input
                                id="mission_summary_id"
                                type="text"
                                required
                                aria-invalid={Boolean(missionForm.errors.summary_id)}
                                value={missionForm.data.summary_id}
                                onChange={(e) => missionForm.setData('summary_id', e.target.value)}
                                className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                            />
                            {missionForm.errors.summary_id && (
                                <p role="alert" className="mt-1 text-xs text-destructive">
                                    {missionForm.errors.summary_id}
                                </p>
                            )}
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="mission_step_1_id"
                                    className="block text-xs font-semibold text-brand-navy"
                                >
                                    {t.admin.labelStep1Id}
                                </label>
                                <input
                                    id="mission_step_1_id"
                                    type="text"
                                    required
                                    aria-invalid={Boolean(missionForm.errors.step_1_id)}
                                    value={missionForm.data.step_1_id}
                                    onChange={(e) => missionForm.setData('step_1_id', e.target.value)}
                                    className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                                />
                                {missionForm.errors.step_1_id && (
                                    <p role="alert" className="mt-1 text-xs text-destructive">
                                        {missionForm.errors.step_1_id}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label
                                    htmlFor="mission_step_2_id"
                                    className="block text-xs font-semibold text-brand-navy"
                                >
                                    {t.admin.labelStep2Id}
                                </label>
                                <input
                                    id="mission_step_2_id"
                                    type="text"
                                    required
                                    aria-invalid={Boolean(missionForm.errors.step_2_id)}
                                    value={missionForm.data.step_2_id}
                                    onChange={(e) => missionForm.setData('step_2_id', e.target.value)}
                                    className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                                />
                                {missionForm.errors.step_2_id && (
                                    <p role="alert" className="mt-1 text-xs text-destructive">
                                        {missionForm.errors.step_2_id}
                                    </p>
                                )}
                            </div>
                        </div>
                    </fieldset>

                    <fieldset className="space-y-3 border-t border-border-hairline pt-4">
                        <legend className="font-display text-xs font-bold tracking-wide text-ink-muted uppercase">
                            {t.admin.sectionEn}
                        </legend>
                        <div>
                            <label htmlFor="mission_title_en" className="block text-xs font-semibold text-brand-navy">
                                {t.admin.labelTitleEn}
                            </label>
                            <input
                                id="mission_title_en"
                                type="text"
                                required
                                aria-invalid={Boolean(missionForm.errors.title_en)}
                                value={missionForm.data.title_en}
                                onChange={(e) => missionForm.setData('title_en', e.target.value)}
                                className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                            />
                            {missionForm.errors.title_en && (
                                <p role="alert" className="mt-1 text-xs text-destructive">
                                    {missionForm.errors.title_en}
                                </p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="mission_summary_en" className="block text-xs font-semibold text-brand-navy">
                                {t.admin.labelSummaryEn}
                            </label>
                            <input
                                id="mission_summary_en"
                                type="text"
                                required
                                aria-invalid={Boolean(missionForm.errors.summary_en)}
                                value={missionForm.data.summary_en}
                                onChange={(e) => missionForm.setData('summary_en', e.target.value)}
                                className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                            />
                            {missionForm.errors.summary_en && (
                                <p role="alert" className="mt-1 text-xs text-destructive">
                                    {missionForm.errors.summary_en}
                                </p>
                            )}
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="mission_step_1_en"
                                    className="block text-xs font-semibold text-brand-navy"
                                >
                                    {t.admin.labelStep1En}
                                </label>
                                <input
                                    id="mission_step_1_en"
                                    type="text"
                                    required
                                    aria-invalid={Boolean(missionForm.errors.step_1_en)}
                                    value={missionForm.data.step_1_en}
                                    onChange={(e) => missionForm.setData('step_1_en', e.target.value)}
                                    className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                                />
                                {missionForm.errors.step_1_en && (
                                    <p role="alert" className="mt-1 text-xs text-destructive">
                                        {missionForm.errors.step_1_en}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label
                                    htmlFor="mission_step_2_en"
                                    className="block text-xs font-semibold text-brand-navy"
                                >
                                    {t.admin.labelStep2En}
                                </label>
                                <input
                                    id="mission_step_2_en"
                                    type="text"
                                    required
                                    aria-invalid={Boolean(missionForm.errors.step_2_en)}
                                    value={missionForm.data.step_2_en}
                                    onChange={(e) => missionForm.setData('step_2_en', e.target.value)}
                                    className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                                />
                                {missionForm.errors.step_2_en && (
                                    <p role="alert" className="mt-1 text-xs text-destructive">
                                        {missionForm.errors.step_2_en}
                                    </p>
                                )}
                            </div>
                        </div>
                    </fieldset>

                    <div className="flex justify-end gap-2 border-t border-border-hairline pt-4">
                        <Button type="button" variant="outline" size="sm" onClick={() => setCreateModalOpen(false)}>
                            {t.common.cancel}
                        </Button>
                        <Button type="submit" variant="primary" size="sm" disabled={missionForm.processing}>
                            {missionForm.processing ? t.common.loading : t.common.save}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
