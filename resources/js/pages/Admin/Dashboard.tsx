import { Head, router, useForm } from '@inertiajs/react';
import {
    Award,
    CheckCircle2,
    ClipboardCheck,
    ExternalLink,
    Plus,
    RotateCcw,
    ShieldCheck,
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
    allMissions: Array<{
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
    }>;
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

    const formatLogAction = (action: string, meta: Record<string, string | number>): string => {
        const mission = meta.mission ? ` (${meta.mission})` : '';
        const team = meta.team ? ` "${meta.team}"` : '';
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
                `Mengubah status misi (${meta.code ?? ''}) → ${meta.status ?? ''}`,
                `Updated mission (${meta.code ?? ''}) → ${meta.status ?? ''}`,
            ],
            'team.joined': [`Bergabung ke tim${team}`, `Joined squad${team}`],
            'team.created': [`Membentuk tim baru${team}`, `Created squad${team}`],
        };
        const pair = map[action];
        return pair ? pick(pair[0], pair[1]) : action;
    };

    const statusLabel = (status: 'draft' | 'published' | 'archived') =>
        status === 'published'
            ? t.admin.statusPublished
            : status === 'archived'
              ? t.admin.statusArchived
              : t.admin.statusDraft;
    const [tab, setTab] = useState<'reviews' | 'overview' | 'missions'>(
        pendingSubmissions.length > 0 ? 'reviews' : 'overview',
    );
    const [feedbackById, setFeedbackById] = useState<Record<number, string>>({});
    const [createModalOpen, setCreateModalOpen] = useState(false);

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
        router.post(
            `/admin/reviews/${submissionId}`,
            {
                decision,
                reviewer_feedback: feedbackById[submissionId] ?? '',
            },
            { preserveScroll: true },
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
                        <div className="inline-flex items-center gap-2 text-xs font-bold text-brand-blue">
                            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                            <span>ACTERRA OPERATIONS</span>
                        </div>
                        <h1 className="mt-1 font-display text-3xl font-extrabold text-brand-navy">{t.admin.title}</h1>
                        <p className="mt-1 text-sm text-ink-muted">{t.admin.subtitle}</p>
                    </div>
                    <Button type="button" variant="primary" size="sm" onClick={() => setCreateModalOpen(true)}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {t.admin.createMissionBtn}
                    </Button>
                </header>

                {/* 4 KPI Telemetry Cards */}
                <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Platform metrics">
                    <div className="rounded-xl border border-border-hairline bg-surface-card p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                            <span>{t.admin.kpiActiveExplorers}</span>
                            <Users className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                        </div>
                        <div className="mt-2 font-mono text-3xl font-bold text-brand-navy tabular-nums">
                            {kpis.activeExplorers}
                        </div>
                    </div>

                    <div className="rounded-xl border border-amber-300 bg-accent-amber-soft/50 p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-accent-amber-ink">
                            <span>{t.admin.kpiPendingReviews}</span>
                            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="mt-2 font-mono text-3xl font-bold text-brand-navy tabular-nums">
                            {kpis.pendingReviews}
                        </div>
                    </div>

                    <div className="rounded-xl border border-border-hairline bg-surface-card p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                            <span>{t.admin.kpiVerifiedStamps}</span>
                            <Award className="h-4 w-4 text-status-success-text" aria-hidden="true" />
                        </div>
                        <div className="mt-2 font-mono text-3xl font-bold text-brand-navy tabular-nums">
                            {kpis.verifiedStamps}
                        </div>
                    </div>

                    <div className="rounded-xl border border-brand-navy bg-brand-navy p-5 text-white">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                            <span>{t.admin.kpiFastestTeam}</span>
                            <TrendingUp className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                        </div>
                        <div className="mt-2 truncate font-display text-lg font-extrabold text-white">
                            {kpis.fastestTeamName}
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-semibold text-accent-amber tabular-nums">
                            +{kpis.fastestTeamGrowth} {t.common.points} (7d)
                        </div>
                    </div>
                </section>

                {/* Admin Tabs */}
                <div className="mt-6 flex flex-wrap gap-2 border-b border-border-hairline pb-3" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'reviews'}
                        onClick={() => setTab('reviews')}
                        className={cn(
                            'inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer',
                            tab === 'reviews' ? 'bg-brand-navy text-white' : 'bg-surface-card text-ink-muted hover:bg-secondary',
                        )}
                    >
                        {t.admin.tabReviews}
                        <span className="rounded-full bg-accent-amber px-2 py-0.5 font-mono text-xs font-bold text-brand-navy tabular-nums">
                            {pendingSubmissions.length}
                        </span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'overview'}
                        onClick={() => setTab('overview')}
                        className={cn(
                            'min-h-[44px] rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer',
                            tab === 'overview' ? 'bg-brand-navy text-white' : 'bg-surface-card text-ink-muted hover:bg-secondary',
                        )}
                    >
                        {t.admin.tabOverview}
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'missions'}
                        onClick={() => setTab('missions')}
                        className={cn(
                            'min-h-[44px] rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer',
                            tab === 'missions' ? 'bg-brand-navy text-white' : 'bg-surface-card text-ink-muted hover:bg-secondary',
                        )}
                    >
                        {t.admin.tabMissions}
                    </button>
                </div>

                {/* Tab 1: Evidence Review Queue */}
                {tab === 'reviews' && (
                    <section className="mt-6 space-y-4" aria-label="Evidence review queue">
                        {pendingSubmissions.length === 0 ? (
                            <div className="rounded-xl border border-border-hairline bg-surface-card p-10 text-center">
                                <CheckCircle2 className="mx-auto h-8 w-8 text-status-success-text" aria-hidden="true" />
                                <p className="mt-2 text-sm font-medium text-ink-muted">{t.admin.reviewQueueEmpty}</p>
                            </div>
                        ) : (
                            pendingSubmissions.map((sub) => (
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
                                        <span className="font-mono text-xs text-ink-muted">
                                            {new Date(sub.created_at).toLocaleString(dateLocale, {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </span>
                                    </div>

                                    <div className="mt-4 rounded-lg bg-surface-bg p-4">
                                        <p className="text-sm leading-relaxed text-ink-body">{sub.reflection_text}</p>
                                        <div className="mt-3 flex flex-wrap gap-4">
                                            {sub.evidence_url && (
                                                <a
                                                    href={sub.evidence_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline"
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
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-status-teal hover:underline"
                                                >
                                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                    Attachment
                                                </a>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                                        <input
                                            type="text"
                                            value={feedbackById[sub.id] ?? ''}
                                            onChange={(e) =>
                                                setFeedbackById((prev) => ({ ...prev, [sub.id]: e.target.value }))
                                            }
                                            placeholder={t.admin.feedbackPlaceholder}
                                            aria-label={t.admin.feedbackPlaceholder}
                                            className="min-h-[42px] flex-1 rounded-lg border border-input bg-white px-3.5 text-sm"
                                        />
                                        <div className="flex flex-wrap gap-2">
                                            <Button
                                                type="button"
                                                variant="success"
                                                size="sm"
                                                onClick={() => decide(sub.id, 'approve')}
                                            >
                                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                                {t.admin.approveBtn}
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => decide(sub.id, 'request_revision')}
                                            >
                                                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                                                {t.admin.reviseBtn}
                                            </Button>
                                        </div>
                                    </div>
                                </article>
                            ))
                        )}
                    </section>
                )}

                {/* Tab 2: Overview (Popular Missions + Activity Logs) */}
                {tab === 'overview' && (
                    <div className="mt-6 grid gap-6 lg:grid-cols-12">
                        <section className="rounded-xl border border-border-hairline bg-surface-card p-6 lg:col-span-7">
                            <h2 className="font-display text-base font-extrabold text-brand-navy">
                                {t.admin.popularMissionsTitle}
                            </h2>
                            <ul className="mt-4 divide-y divide-border-hairline">
                                {popularMissions.map((m) => (
                                    <li key={m.id} className="flex items-center justify-between gap-3 py-3">
                                        <div>
                                            <span className="font-mono text-[11px] font-semibold text-ink-muted">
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
                                            <span className="font-mono text-[11px] text-ink-muted">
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

                {/* Tab 3: Manage Missions (Responsive Cards on Mobile + Table on Desktop) */}
                {tab === 'missions' && (
                    <section className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-4 sm:p-5">
                        {/* Mobile stacked cards (< md) — zero horizontal overflow */}
                        <div className="space-y-3 md:hidden">
                            {allMissions.map((m) => (
                                <div
                                    key={m.id}
                                    className="rounded-lg border border-border-hairline bg-surface-bg/50 p-4"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-xs font-semibold text-ink-muted">{m.code}</span>
                                        <Badge variant={m.status === 'published' ? 'success' : 'neutral'}>
                                            {statusLabel(m.status)}
                                        </Badge>
                                    </div>
                                    <p className="mt-2 font-display text-sm font-bold text-brand-navy">
                                        {pick(m.title_id, m.title_en)}
                                    </p>
                                    <div className="mt-3 flex items-center justify-between gap-2">
                                        <CategoryBadge category={m.category} />
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                router.patch(
                                                    `/admin/missions/${m.id}/toggle-status`,
                                                    {},
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            {m.status === 'published' ? t.admin.actionArchive : t.admin.actionPublish}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desktop clean table (>= md) */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border-hairline text-xs text-ink-muted">
                                        <th className="pb-3 font-semibold">{t.admin.colCode}</th>
                                        <th className="pb-3 font-semibold">{t.admin.colMission}</th>
                                        <th className="pb-3 font-semibold">{t.admin.colPillar}</th>
                                        <th className="pb-3 font-semibold">{t.admin.colStatus}</th>
                                        <th className="pb-3 text-right font-semibold">{t.admin.colAction}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-hairline">
                                    {allMissions.map((m) => (
                                        <tr key={m.id}>
                                            <td className="py-3 font-mono text-xs font-semibold text-ink-muted">
                                                {m.code}
                                            </td>
                                            <td className="py-3 font-semibold text-brand-navy">
                                                {pick(m.title_id, m.title_en)}
                                            </td>
                                            <td className="py-3">
                                                <CategoryBadge category={m.category} />
                                            </td>
                                            <td className="py-3">
                                                <Badge variant={m.status === 'published' ? 'success' : 'neutral'}>
                                                    {statusLabel(m.status)}
                                                </Badge>
                                            </td>
                                            <td className="py-3 text-right">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        router.patch(
                                                            `/admin/missions/${m.id}/toggle-status`,
                                                            {},
                                                            { preserveScroll: true },
                                                        )
                                                    }
                                                >
                                                    {m.status === 'published'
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

            {/* Create New Bilingual Mission Modal */}
            <Modal open={createModalOpen} onOpenChange={setCreateModalOpen} title={t.admin.createMissionBtn}>
                <form onSubmit={submitNewMission} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <select
                            aria-label="Category"
                            value={missionForm.data.category}
                            onChange={(e) => missionForm.setData('category', e.target.value as MissionCategory)}
                            className="rounded-lg border border-input bg-white px-3 py-2 text-xs font-semibold"
                        >
                            <option value="technology">Technology</option>
                            <option value="language">Language</option>
                            <option value="leadership">Leadership</option>
                        </select>
                        <select
                            aria-label="Difficulty"
                            value={missionForm.data.difficulty}
                            onChange={(e) => missionForm.setData('difficulty', e.target.value as MissionDifficulty)}
                            className="rounded-lg border border-input bg-white px-3 py-2 text-xs font-semibold"
                        >
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <input
                            type="number"
                            min={5}
                            value={missionForm.data.estimated_minutes}
                            onChange={(e) => missionForm.setData('estimated_minutes', Number(e.target.value))}
                            placeholder="Minutes"
                            className="rounded-lg border border-input bg-white px-3 py-2 text-xs"
                        />
                        <input
                            type="number"
                            min={50}
                            step={50}
                            value={missionForm.data.points}
                            onChange={(e) => missionForm.setData('points', Number(e.target.value))}
                            placeholder="Points"
                            className="rounded-lg border border-input bg-white px-3 py-2 text-xs"
                        />
                        <select
                            aria-label="Verification mode"
                            value={missionForm.data.verification_mode}
                            onChange={(e) =>
                                missionForm.setData('verification_mode', e.target.value as VerificationMode)
                            }
                            className="rounded-lg border border-input bg-white px-3 py-2 text-xs font-semibold"
                        >
                            <option value="instant">Instant</option>
                            <option value="admin_review">Review</option>
                        </select>
                    </div>
                    <input
                        type="text"
                        required
                        placeholder="Judul Misi (ID)"
                        value={missionForm.data.title_id}
                        onChange={(e) => missionForm.setData('title_id', e.target.value)}
                        className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm"
                    />
                    <input
                        type="text"
                        required
                        placeholder="Mission Title (EN)"
                        value={missionForm.data.title_en}
                        onChange={(e) => missionForm.setData('title_en', e.target.value)}
                        className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm"
                    />
                    <input
                        type="text"
                        required
                        placeholder="Ringkasan singkat (ID)"
                        value={missionForm.data.summary_id}
                        onChange={(e) => missionForm.setData('summary_id', e.target.value)}
                        className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm"
                    />
                    <input
                        type="text"
                        required
                        placeholder="Short summary (EN)"
                        value={missionForm.data.summary_en}
                        onChange={(e) => missionForm.setData('summary_en', e.target.value)}
                        className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="text"
                            required
                            placeholder="Langkah 1 (ID)"
                            value={missionForm.data.step_1_id}
                            onChange={(e) => missionForm.setData('step_1_id', e.target.value)}
                            className="rounded-lg border border-input bg-white px-3 py-2 text-xs"
                        />
                        <input
                            type="text"
                            required
                            placeholder="Step 1 (EN)"
                            value={missionForm.data.step_1_en}
                            onChange={(e) => missionForm.setData('step_1_en', e.target.value)}
                            className="rounded-lg border border-input bg-white px-3 py-2 text-xs"
                        />
                        <input
                            type="text"
                            required
                            placeholder="Langkah 2 (ID)"
                            value={missionForm.data.step_2_id}
                            onChange={(e) => missionForm.setData('step_2_id', e.target.value)}
                            className="rounded-lg border border-input bg-white px-3 py-2 text-xs"
                        />
                        <input
                            type="text"
                            required
                            placeholder="Step 2 (EN)"
                            value={missionForm.data.step_2_en}
                            onChange={(e) => missionForm.setData('step_2_en', e.target.value)}
                            className="rounded-lg border border-input bg-white px-3 py-2 text-xs"
                        />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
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
