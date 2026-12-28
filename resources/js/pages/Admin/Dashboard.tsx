import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, ExternalLink, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { type FormEvent, useRef, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CategoryBadge, countryLabel } from '@/components/ui/CategoryBadge';
import { CountUp } from '@/components/ui/CountUp';
import { Modal } from '@/components/ui/Modal';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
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

interface AdminMissionStep {
    id: number;
    step_order: number;
    text_id: string;
    text_en: string;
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
    stamp_code: string;
    is_featured: boolean;
    title_id: string;
    title_en: string;
    summary_id: string;
    summary_en: string;
    objective_id: string;
    objective_en: string;
    evidence_prompt_id: string;
    evidence_prompt_en: string;
    steps: AdminMissionStep[];
    status: 'draft' | 'published' | 'archived';
    participations_count: number;
}

interface AdminCommunityCard {
    id: number;
    category: string;
    phrase_id: string;
    phrase_en: string;
    author_name: string | null;
    author_school: string | null;
    likes_count: number;
    created_at: string | null;
    hidden_at: string | null;
}

interface AdminAppreciation {
    id: number;
    message: string;
    team_name: string | null;
    team_slug: string | null;
    sender_name: string | null;
    recipient_name: string | null;
    created_at: string | null;
    hidden_at: string | null;
}

interface ModerationDeleteTarget {
    kind: 'card' | 'appreciation';
    id: number;
    label: string;
}

interface MissionFormData {
    category: MissionCategory;
    difficulty: MissionDifficulty;
    estimated_minutes: number;
    points: number;
    verification_mode: VerificationMode;
    is_featured: boolean;
    title_id: string;
    title_en: string;
    summary_id: string;
    summary_en: string;
    objective_id: string;
    objective_en: string;
    evidence_prompt_id: string;
    evidence_prompt_en: string;
    steps: Array<{ text_id: string; text_en: string }>;
}

function emptyMissionForm(): MissionFormData {
    return {
        category: 'technology',
        difficulty: 'beginner',
        estimated_minutes: 20,
        points: 100,
        verification_mode: 'instant',
        is_featured: false,
        title_id: '',
        title_en: '',
        summary_id: '',
        summary_en: '',
        objective_id: '',
        objective_en: '',
        evidence_prompt_id: '',
        evidence_prompt_en: '',
        steps: [
            { text_id: '', text_en: '' },
            { text_id: '', text_en: '' },
            { text_id: '', text_en: '' },
        ],
    };
}

interface AdminDashboardProps {
    kpis: {
        activeExplorers: number;
        pendingReviews: number;
        topMissionTitleId: string | null;
        topMissionTitleEn: string | null;
        topMissionParticipations: number;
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
    communityCards: AdminCommunityCard[];
    appreciations: AdminAppreciation[];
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
    communityCards,
    appreciations,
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
            'mission.updated': [
                `Memperbarui misi (${meta.code ?? ''})`,
                `Updated mission (${meta.code ?? ''})`,
            ],
            'mission.deleted': [
                `Menghapus misi (${meta.code ?? ''})`,
                `Deleted mission (${meta.code ?? ''})`,
            ],
            'mission.status_changed': [
                `Mengubah status misi (${meta.code ?? ''}): ${localizedStatus}`,
                `Updated mission (${meta.code ?? ''}): ${localizedStatus}`,
            ],
            'team.joined': [`Bergabung ke tim${team}`, `Joined team${team}`],
            'team.left': [`Keluar dari tim${team}`, `Left team${team}`],
            'team.created': [`Membentuk tim baru${team}`, `Created team${team}`],
            'team.cosigned': [
                `Memberi apresiasi kepada ${meta.recipient ?? ''} di tim${team}`,
                `Appreciated ${meta.recipient ?? ''} on team${team}`,
            ],
            'content.phrase_card_hidden': [
                `Menyembunyikan kartu ungkapan komunitas${meta.phrase ? `: "${meta.phrase}"` : ''}`,
                `Hid community phrase card${meta.phrase ? `: "${meta.phrase}"` : ''}`,
            ],
            'content.phrase_card_restored': [
                `Menampilkan kembali kartu ungkapan komunitas${meta.phrase ? `: "${meta.phrase}"` : ''}`,
                `Restored community phrase card${meta.phrase ? `: "${meta.phrase}"` : ''}`,
            ],
            'content.phrase_card_deleted': [
                `Menghapus kartu ungkapan komunitas${meta.phrase ? `: "${meta.phrase}"` : ''}`,
                `Deleted community phrase card${meta.phrase ? `: "${meta.phrase}"` : ''}`,
            ],
            'content.appreciation_hidden': [
                `Menyembunyikan apresiasi tim${team}`,
                `Hid team appreciation${team}`,
            ],
            'content.appreciation_restored': [
                `Menampilkan kembali apresiasi tim${team}`,
                `Restored team appreciation${team}`,
            ],
            'content.appreciation_deleted': [
                `Menghapus apresiasi tim${team}`,
                `Deleted team appreciation${team}`,
            ],
        };
        const pair = map[action];
        return pair ? pick(pair[0], pair[1]) : action;
    };

    const [tab, setTab] = useState<'reviews' | 'overview' | 'missions' | 'moderation'>(
        pendingSubmissions.length > 0 ? 'reviews' : 'overview',
    );
    const [confirmDeleteContent, setConfirmDeleteContent] = useState<ModerationDeleteTarget | null>(null);
    const [feedbackById, setFeedbackById] = useState<Record<number, string>>({});
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editingMission, setEditingMission] = useState<AdminMissionRow | null>(null);
    const [confirmApproveSub, setConfirmApproveSub] = useState<PendingSubmission | null>(null);
    const [confirmToggleMission, setConfirmToggleMission] = useState<AdminMissionRow | null>(null);
    const [confirmDeleteMission, setConfirmDeleteMission] = useState<AdminMissionRow | null>(null);
    const [busyKey, setBusyKey] = useState<string | null>(null);
    const pageRef = useRef<HTMLDivElement>(null);

    const missionForm = useForm<MissionFormData>(emptyMissionForm());
    const stepErrors = missionForm.errors as Record<string, string | undefined>;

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

    const openCreateMission = () => {
        missionForm.setData(emptyMissionForm());
        missionForm.clearErrors();
        setEditingMission(null);
        setCreateModalOpen(true);
    };

    const openEditMission = (mission: AdminMissionRow) => {
        missionForm.setData({
            category: mission.category,
            difficulty: mission.difficulty,
            estimated_minutes: mission.estimated_minutes,
            points: mission.points,
            verification_mode: mission.verification_mode,
            is_featured: mission.is_featured,
            title_id: mission.title_id,
            title_en: mission.title_en,
            summary_id: mission.summary_id,
            summary_en: mission.summary_en,
            objective_id: mission.objective_id,
            objective_en: mission.objective_en,
            evidence_prompt_id: mission.evidence_prompt_id,
            evidence_prompt_en: mission.evidence_prompt_en,
            steps: [
                ...mission.steps.map((step) => ({ text_id: step.text_id, text_en: step.text_en })),
                ...Array.from({ length: Math.max(0, 3 - mission.steps.length) }, () => ({
                    text_id: '',
                    text_en: '',
                })),
            ].slice(0, 4),
        });
        missionForm.clearErrors();
        setCreateModalOpen(false);
        setEditingMission(mission);
    };

    const closeMissionModal = () => {
        setCreateModalOpen(false);
        setEditingMission(null);
        missionForm.clearErrors();
    };

    const updateStep = (index: number, field: 'text_id' | 'text_en', value: string) => {
        missionForm.setData(
            'steps',
            missionForm.data.steps.map((step, i) => (i === index ? { ...step, [field]: value } : step)),
        );
    };

    const addStep = () => {
        if (missionForm.data.steps.length >= 4) {
            return;
        }
        missionForm.setData('steps', [...missionForm.data.steps, { text_id: '', text_en: '' }]);
    };

    const removeStep = (index: number) => {
        if (missionForm.data.steps.length <= 3) {
            return;
        }
        missionForm.setData(
            'steps',
            missionForm.data.steps.filter((_, i) => i !== index),
        );
    };

    const submitMission = (e: FormEvent) => {
        e.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setCreateModalOpen(false);
                setEditingMission(null);
                missionForm.reset();
            },
        };

        if (editingMission) {
            missionForm.patch(`/admin/missions/${editingMission.id}`, options);
        } else {
            missionForm.post('/admin/missions', options);
        }
    };

    const executeDeleteMission = (mission: AdminMissionRow) => {
        setBusyKey(`delete-${mission.id}`);
        router.delete(`/admin/missions/${mission.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setBusyKey(null);
                setConfirmDeleteMission(null);
            },
        });
    };

    const executeToggleCardVisibility = (card: AdminCommunityCard) => {
        setBusyKey(`card-vis-${card.id}`);
        router.patch(
            `/admin/content/phrase-cards/${card.id}/visibility`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setBusyKey(null),
            },
        );
    };

    const executeToggleAppreciationVisibility = (appreciation: AdminAppreciation) => {
        setBusyKey(`appreciation-vis-${appreciation.id}`);
        router.patch(
            `/admin/content/appreciations/${appreciation.id}/visibility`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setBusyKey(null),
            },
        );
    };

    const executeDeleteContent = () => {
        if (!confirmDeleteContent) return;
        const { kind, id } = confirmDeleteContent;
        setBusyKey(`content-delete-${kind}-${id}`);
        const url =
            kind === 'card'
                ? `/admin/content/phrase-cards/${id}`
                : `/admin/content/appreciations/${id}`;

        router.delete(url, {
            preserveScroll: true,
            onFinish: () => {
                setBusyKey(null);
                setConfirmDeleteContent(null);
            },
        });
    };

    useGSAP(
        () => {
            const root = pageRef.current;
            if (!root) return;

            const panel = root.querySelector<HTMLElement>('[data-admin-panel]');
            if (!panel) return;

            if (prefersReducedMotion()) {
                gsap.set(panel, { clearProps: 'transform,opacity,visibility' });
                return;
            }

            gsap.fromTo(
                panel,
                { autoAlpha: 0, y: 8 },
                { autoAlpha: 1, y: 0, duration: 0.24, ease: 'power2.out', clearProps: 'transform,opacity,visibility' },
            );
        },
        { dependencies: [tab], scope: pageRef },
    );

    return (
        <AppLayout>
            <Head title={t.admin.title} />

            <div ref={pageRef} className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
                <header data-reveal="up" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="font-display text-3xl font-medium tracking-[-0.015em] text-brand-navy">
                            {t.admin.title}
                        </h1>
                        <p className="mt-2 text-sm text-ink-muted">{t.admin.subtitle}</p>
                    </div>
                    <Button type="button" variant="primary" size="sm" onClick={openCreateMission}>
                        <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        {t.admin.createMissionBtn}
                    </Button>
                </header>

                {/* 4 Quiet Numbers-Only Stat Cards (unslop Details pass: no decorative corner icons) */}
                <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label={t.admin.kpiLabel}>
                    <div
                        data-reveal="up"
                        className="rounded-xl border border-border-hairline bg-surface-card p-5"
                    >
                        <div className="text-xs text-ink-muted">{t.admin.kpiActiveExplorers}</div>
                        <div className="mt-2 font-mono text-3xl font-medium text-brand-navy tabular-nums">
                            <CountUp value={kpis.activeExplorers} duration={1} />
                        </div>
                    </div>

                    <div
                        data-reveal="up"
                        data-reveal-delay="60"
                        className="rounded-xl border border-border-hairline bg-surface-card p-5"
                    >
                        <div className="text-xs text-ink-muted">{t.admin.kpiPendingReviews}</div>
                        <div
                            className={cn(
                                'mt-2 font-mono text-3xl font-medium tabular-nums',
                                kpis.pendingReviews > 0 ? 'text-brand-blue' : 'text-brand-navy',
                            )}
                        >
                            <CountUp value={kpis.pendingReviews} duration={1} delay={0.06} />
                        </div>
                    </div>

                    <div
                        data-reveal="up"
                        data-reveal-delay="120"
                        className="rounded-xl border border-border-hairline bg-surface-card p-5"
                    >
                        <div className="text-xs text-ink-muted">{t.admin.kpiTopMission}</div>
                        <div className="mt-2 truncate font-display text-lg font-medium text-brand-navy">
                            {kpis.topMissionTitleId || kpis.topMissionTitleEn
                                ? pick(String(kpis.topMissionTitleId ?? ''), String(kpis.topMissionTitleEn ?? ''))
                                : '-'}
                        </div>
                        <div className="mt-1 font-mono text-xs text-brand-blue tabular-nums">
                            <CountUp value={kpis.topMissionParticipations} duration={1} delay={0.12} />{' '}
                            {t.admin.activeCountLabel}
                        </div>
                    </div>

                    <div
                        data-reveal="up"
                        data-reveal-delay="180"
                        className="rounded-xl border border-border-hairline bg-surface-card p-5"
                    >
                        <div className="text-xs text-ink-muted">{t.admin.kpiFastestTeam}</div>
                        <div className="mt-2 truncate font-display text-lg font-medium text-brand-navy">
                            {kpis.fastestTeamName}
                        </div>
                        <div className="mt-1 font-mono text-xs text-status-success-text tabular-nums">
                            +<CountUp value={kpis.fastestTeamGrowth} duration={1} delay={0.18} />{' '}
                            {t.common.points} · {t.teams.growth7d}
                        </div>
                    </div>
                </section>

                {/* Admin Tabs */}
                <div
                    data-reveal="up"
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
                            'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
                            tab === 'reviews'
                                ? 'bg-brand-navy-solid text-white'
                                : 'border border-border-hairline bg-surface-card text-ink-muted hover:bg-secondary',
                        )}
                    >
                        {t.admin.tabReviews}
                        <span className="rounded-md bg-accent-amber px-2 py-0.5 font-mono text-xs font-medium text-brand-navy-solid tabular-nums">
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
                            'min-h-11 shrink-0 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
                            tab === 'overview'
                                ? 'bg-brand-navy-solid text-white'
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
                            'min-h-11 shrink-0 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
                            tab === 'missions'
                                ? 'bg-brand-navy-solid text-white'
                                : 'border border-border-hairline bg-surface-card text-ink-muted hover:bg-secondary',
                        )}
                    >
                        {t.admin.tabMissions}
                    </button>
                    <button
                        id="admin-tab-moderation"
                        type="button"
                        role="tab"
                        aria-selected={tab === 'moderation'}
                        aria-controls="admin-panel-moderation"
                        onClick={() => setTab('moderation')}
                        className={cn(
                            'min-h-11 shrink-0 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
                            tab === 'moderation'
                                ? 'bg-brand-navy-solid text-white'
                                : 'border border-border-hairline bg-surface-card text-ink-muted hover:bg-secondary',
                        )}
                    >
                        {t.admin.tabModeration}
                    </button>
                </div>

                {/* Tab 1: Evidence Review Queue */}
                {tab === 'reviews' && (
                    <section
                        id="admin-panel-reviews"
                        role="tabpanel"
                        aria-labelledby="admin-tab-reviews"
                        data-admin-panel
                        className="mt-6 space-y-4"
                    >
                        {pendingSubmissions.length === 0 ? (
                            <div className="rounded-xl border border-border-hairline bg-surface-card p-10 text-center">
                                <CheckCircle2 className="mx-auto h-8 w-8 text-status-success-text" aria-hidden="true" />
                                <p className="mt-2 text-sm font-medium text-ink-muted">{t.admin.reviewQueueEmpty}</p>
                            </div>
                        ) : (
                            pendingSubmissions.map((sub, idx) => {
                                const feedbackValue = feedbackById[sub.id] ?? '';
                                const hasFeedback = feedbackValue.trim().length > 0;
                                const isSubmittingRow =
                                    busyKey === `approve-${sub.id}` || busyKey === `request_revision-${sub.id}`;

                                return (
                                    <article
                                        key={sub.id}
                                        data-reveal="up"
                                        data-reveal-delay={Math.min(idx * 60, 240)}
                                        className="rounded-xl border border-border-hairline bg-surface-card p-6"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <CategoryBadge category={sub.mission.category} />
                                                    <span className="font-mono text-xs font-medium text-ink-muted">
                                                        {sub.mission.code}
                                                    </span>
                                                    <Badge variant="gold">
                                                        +{sub.mission.points} {t.common.points}
                                                    </Badge>
                                                </div>
                                                <h2 className="mt-2 font-display text-lg font-medium text-brand-navy">
                                                    {pick(sub.mission.title_id, sub.mission.title_en)}
                                                </h2>
                                                <p className="text-xs font-medium text-ink-muted">
                                                    {sub.explorer.name} ({sub.explorer.explorer_code}) ·{' '}
                                                    {sub.explorer.school_name} ({countryLabel(sub.explorer.country_code, t.common.countryNames)})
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

                                        {/* Flattened evidence section: hairline dividers, no nested box */}
                                        <div className="mt-4 border-y border-border-hairline py-4">
                                            <p className="text-sm leading-relaxed text-ink-body">{sub.reflection_text}</p>
                                            {(sub.evidence_url || sub.attachment_path) && (
                                                <div className="mt-3 flex flex-wrap gap-4">
                                                    {sub.evidence_url && (
                                                        <a
                                                            href={sub.evidence_url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex min-h-[40px] items-center gap-1 text-xs font-medium text-brand-blue hover:underline"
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
                                                            className="inline-flex min-h-[40px] items-center gap-1 text-xs font-medium text-status-teal hover:underline"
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
                        data-admin-panel
                        className="mt-6 grid gap-6 lg:grid-cols-12"
                    >
                        <section
                            data-reveal="right"
                            className="rounded-xl border border-border-hairline bg-surface-card p-6 lg:col-span-7"
                        >
                            <h2 className="font-display text-base font-medium text-brand-navy">
                                {t.admin.popularMissionsTitle}
                            </h2>
                            <ul className="mt-4 divide-y divide-border-hairline">
                                {popularMissions.map((m) => (
                                    <li key={m.id} className="flex items-center justify-between gap-3 py-3">
                                        <div>
                                            <span className="font-mono text-xs font-medium text-ink-muted">
                                                {m.code}
                                            </span>
                                            <p className="text-sm font-medium text-brand-navy">
                                                {pick(m.title_id, m.title_en)}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                                            <span className="font-medium text-brand-blue">
                                                {m.participations_count} {t.admin.activeCountLabel}
                                            </span>
                                            <span className="font-medium text-status-success-text">
                                                {m.stamps_count} {t.common.stamps}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section
                            data-reveal="left"
                            data-reveal-delay="80"
                            className="rounded-xl border border-border-hairline bg-surface-card p-6 lg:col-span-5"
                        >
                            <h2 className="font-display text-base font-medium text-brand-navy">
                                {t.admin.recentLogsTitle}
                            </h2>
                            <ol className="mt-4 divide-y divide-border-hairline">
                                {logs.map((log) => (
                                    <li key={log.id} className="py-3 text-xs">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-medium text-brand-navy">{log.actor_name}</span>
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
                        data-admin-panel
                        className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-4 sm:p-5"
                    >
                        {/* Mobile stacked rows (< md): hairline dividers, zero nested cards */}
                        <ul className="divide-y divide-border-hairline md:hidden">
                            {allMissions.map((m) => (
                                <li key={m.id} className="py-4 first:pt-1 last:pb-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-xs font-medium text-ink-muted">{m.code}</span>
                                        <Badge variant={m.status === 'published' ? 'success' : 'neutral'}>
                                            {statusLabel(m.status)}
                                        </Badge>
                                    </div>
                                    <p className="mt-1.5 font-display text-sm font-medium text-brand-navy">
                                        {pick(m.title_id, m.title_en)}
                                    </p>
                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                        <CategoryBadge category={m.category} />
                                        <div className="flex items-center gap-1.5">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                disabled={busyKey !== null}
                                                onClick={() => openEditMission(m)}
                                            >
                                                {t.admin.actionEdit}
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                disabled={busyKey !== null}
                                                onClick={() => setConfirmDeleteMission(m)}
                                            >
                                                {t.admin.actionDelete}
                                            </Button>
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
                                    </div>
                                </li>
                            ))}
                        </ul>

                        {/* Desktop clean table (>= md) */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border-hairline text-xs text-ink-muted">
                                        <th className="pr-3 pb-3 font-medium">{t.admin.colCode}</th>
                                        <th className="px-3 pb-3 font-medium">{t.admin.colMission}</th>
                                        <th className="px-3 pb-3 font-medium">{t.admin.colPillar}</th>
                                        <th className="px-3 pb-3 font-medium">{t.admin.colStatus}</th>
                                        <th className="pl-3 pb-3 text-right font-medium">{t.admin.colAction}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-hairline">
                                    {allMissions.map((m) => (
                                        <tr key={m.id}>
                                            <td className="py-3 pr-3 font-mono text-xs font-medium text-ink-muted">
                                                {m.code}
                                            </td>
                                            <td className="px-3 py-3 font-medium text-brand-navy">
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
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={busyKey !== null}
                                                        onClick={() => openEditMission(m)}
                                                    >
                                                        {t.admin.actionEdit}
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={busyKey !== null}
                                                        onClick={() => setConfirmDeleteMission(m)}
                                                    >
                                                        {t.admin.actionDelete}
                                                    </Button>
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
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}

                {/* Tab 4: Content Moderation (Community Cards + Team Appreciations) */}
                {tab === 'moderation' && (
                    <div
                        id="admin-panel-moderation"
                        role="tabpanel"
                        aria-labelledby="admin-tab-moderation"
                        data-admin-panel
                        className="mt-6 space-y-6"
                    >
                        <section className="rounded-xl border border-border-hairline bg-surface-card p-4 sm:p-5">
                            <h2 className="font-display text-base font-medium text-brand-navy">
                                {t.admin.moderationCardsTitle}
                            </h2>
                            {communityCards.length === 0 ? (
                                <p className="mt-3 text-sm text-ink-muted">{t.admin.moderationCardsEmpty}</p>
                            ) : (
                                <ul className="mt-3 divide-y divide-border-hairline">
                                    {communityCards.map((card) => (
                                        <li
                                            key={card.id}
                                            className="flex flex-col gap-3 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-start sm:justify-between"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Badge variant={card.hidden_at ? 'neutral' : 'success'}>
                                                        {card.hidden_at
                                                            ? t.admin.moderationHidden
                                                            : t.admin.moderationVisible}
                                                    </Badge>
                                                    <span className="text-sm font-medium text-brand-navy">
                                                        {card.phrase_id}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-xs text-ink-muted">{card.phrase_en}</p>
                                                <p className="mt-0.5 text-xs text-ink-muted">
                                                    {t.admin.moderationBy} {card.author_name ?? '-'}
                                                    {card.author_school ? ` · ${card.author_school}` : ''}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-1.5">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={busyKey !== null}
                                                    onClick={() => executeToggleCardVisibility(card)}
                                                >
                                                    {busyKey === `card-vis-${card.id}`
                                                        ? t.common.processing
                                                        : card.hidden_at
                                                          ? t.admin.moderationRestore
                                                          : t.admin.moderationHide}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={busyKey !== null}
                                                    onClick={() =>
                                                        setConfirmDeleteContent({
                                                            kind: 'card',
                                                            id: card.id,
                                                            label: card.phrase_id,
                                                        })
                                                    }
                                                >
                                                    {t.admin.actionDelete}
                                                </Button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className="rounded-xl border border-border-hairline bg-surface-card p-4 sm:p-5">
                            <h2 className="font-display text-base font-medium text-brand-navy">
                                {t.admin.moderationAppreciationsTitle}
                            </h2>
                            {appreciations.length === 0 ? (
                                <p className="mt-3 text-sm text-ink-muted">
                                    {t.admin.moderationAppreciationsEmpty}
                                </p>
                            ) : (
                                <ul className="mt-3 divide-y divide-border-hairline">
                                    {appreciations.map((appreciation) => (
                                        <li
                                            key={appreciation.id}
                                            className="flex flex-col gap-3 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-start sm:justify-between"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Badge variant={appreciation.hidden_at ? 'neutral' : 'success'}>
                                                        {appreciation.hidden_at
                                                            ? t.admin.moderationHidden
                                                            : t.admin.moderationVisible}
                                                    </Badge>
                                                    <span className="text-sm font-medium text-brand-navy">
                                                        {appreciation.message}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-xs text-ink-muted">
                                                    {appreciation.sender_name ?? '-'} →{' '}
                                                    {appreciation.recipient_name ?? '-'}
                                                    {appreciation.team_name ? ` · ${appreciation.team_name}` : ''}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-1.5">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={busyKey !== null}
                                                    onClick={() =>
                                                        executeToggleAppreciationVisibility(appreciation)
                                                    }
                                                >
                                                    {busyKey === `appreciation-vis-${appreciation.id}`
                                                        ? t.common.processing
                                                        : appreciation.hidden_at
                                                          ? t.admin.moderationRestore
                                                          : t.admin.moderationHide}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={busyKey !== null}
                                                    onClick={() =>
                                                        setConfirmDeleteContent({
                                                            kind: 'appreciation',
                                                            id: appreciation.id,
                                                            label: appreciation.message,
                                                        })
                                                    }
                                                >
                                                    {t.admin.actionDelete}
                                                </Button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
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
                        <p className="text-sm font-medium text-brand-navy">
                            {confirmApproveSub.explorer.name} ·{' '}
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
                        <p className="text-sm font-medium text-brand-navy">
                            {confirmToggleMission.code} ·{' '}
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

            {/* Confirm Delete Mission Modal */}
            <Modal
                open={Boolean(confirmDeleteMission)}
                onOpenChange={(open) => {
                    if (!open) setConfirmDeleteMission(null);
                }}
                title={t.admin.confirmDeleteTitle}
                description={t.admin.confirmDeleteDesc}
            >
                {confirmDeleteMission && (
                    <div className="space-y-4">
                        <p className="text-sm font-medium text-brand-navy">
                            {confirmDeleteMission.code} ·{' '}
                            {pick(confirmDeleteMission.title_id, confirmDeleteMission.title_en)}
                        </p>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setConfirmDeleteMission(null)}
                            >
                                {t.common.cancel}
                            </Button>
                            <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                disabled={busyKey !== null}
                                onClick={() => executeDeleteMission(confirmDeleteMission)}
                            >
                                {busyKey ? t.common.processing : t.admin.actionDelete}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Confirm Delete Moderated Content Modal */}
            <Modal
                open={Boolean(confirmDeleteContent)}
                onOpenChange={(open) => {
                    if (!open) setConfirmDeleteContent(null);
                }}
                title={t.admin.moderationDeleteTitle}
                description={t.admin.moderationDeleteDesc}
            >
                {confirmDeleteContent && (
                    <div className="space-y-4">
                        <p className="text-sm font-medium text-brand-navy">{confirmDeleteContent.label}</p>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setConfirmDeleteContent(null)}
                            >
                                {t.common.cancel}
                            </Button>
                            <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                disabled={busyKey !== null}
                                onClick={executeDeleteContent}
                            >
                                {busyKey ? t.common.processing : t.admin.actionDelete}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Create / Edit Bilingual Mission Modal: Fully Labeled, Grouped, Accessible & Error-Aware */}
            <Modal
                open={createModalOpen || editingMission !== null}
                onOpenChange={(open) => {
                    if (!open) closeMissionModal();
                }}
                title={editingMission ? t.admin.editMissionBtn : t.admin.createMissionBtn}
                className="max-w-xl"
            >
                <form onSubmit={submitMission} className="space-y-5">
                    <fieldset className="space-y-3">
                        <legend className="font-display text-sm font-medium text-brand-navy">
                            {t.admin.sectionSettings}
                        </legend>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="mission_category"
                                    className="block text-xs font-medium text-brand-navy"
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
                                    className="block text-xs font-medium text-brand-navy"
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
                                    className="block text-xs font-medium text-brand-navy"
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
                                <label htmlFor="mission_points" className="block text-xs font-medium text-brand-navy">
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
                                <label htmlFor="mission_mode" className="block text-xs font-medium text-brand-navy">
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

                        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium text-brand-navy">
                            <input
                                type="checkbox"
                                checked={missionForm.data.is_featured}
                                onChange={(e) => missionForm.setData('is_featured', e.target.checked)}
                                className="h-4 w-4 rounded border-input accent-brand-blue"
                            />
                            {t.admin.labelFeatured}
                        </label>
                    </fieldset>

                    <fieldset className="space-y-3 border-t border-border-hairline pt-4">
                        <legend className="font-display text-sm font-medium text-brand-navy">
                            {t.admin.sectionId}
                        </legend>
                        <div>
                            <label htmlFor="mission_title_id" className="block text-xs font-medium text-brand-navy">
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
                            <label htmlFor="mission_summary_id" className="block text-xs font-medium text-brand-navy">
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
                        <div>
                            <label htmlFor="mission_objective_id" className="block text-xs font-medium text-brand-navy">
                                {t.admin.labelObjectiveId}
                            </label>
                            <textarea
                                id="mission_objective_id"
                                rows={2}
                                required
                                aria-invalid={Boolean(missionForm.errors.objective_id)}
                                value={missionForm.data.objective_id}
                                onChange={(e) => missionForm.setData('objective_id', e.target.value)}
                                className="mt-1 w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                            />
                            {missionForm.errors.objective_id && (
                                <p role="alert" className="mt-1 text-xs text-destructive">
                                    {missionForm.errors.objective_id}
                                </p>
                            )}
                        </div>
                        <div>
                            <label
                                htmlFor="mission_evidence_prompt_id"
                                className="block text-xs font-medium text-brand-navy"
                            >
                                {t.admin.labelEvidencePromptId}
                            </label>
                            <input
                                id="mission_evidence_prompt_id"
                                type="text"
                                required
                                aria-invalid={Boolean(missionForm.errors.evidence_prompt_id)}
                                value={missionForm.data.evidence_prompt_id}
                                onChange={(e) => missionForm.setData('evidence_prompt_id', e.target.value)}
                                className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                            />
                            {missionForm.errors.evidence_prompt_id && (
                                <p role="alert" className="mt-1 text-xs text-destructive">
                                    {missionForm.errors.evidence_prompt_id}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-brand-navy">{t.admin.stepsLegend}</span>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={missionForm.data.steps.length >= 4}
                                    onClick={addStep}
                                >
                                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                    {t.admin.addStep}
                                </Button>
                            </div>
                            {missionForm.data.steps.map((step, index) => (
                                <div key={`step-id-${index}`}>
                                    <label
                                        htmlFor={`mission_step_${index}_id`}
                                        className="block text-xs font-medium text-brand-navy"
                                    >
                                        {`${t.admin.stepWord} ${index + 1} (ID)`}
                                    </label>
                                    <div className="mt-1 flex gap-2">
                                        <input
                                            id={`mission_step_${index}_id`}
                                            type="text"
                                            required
                                            aria-invalid={Boolean(stepErrors[`steps.${index}.text_id`])}
                                            value={step.text_id}
                                            onChange={(e) => updateStep(index, 'text_id', e.target.value)}
                                            className="min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                                        />
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            aria-label={`${t.admin.removeStep} ${index + 1}`}
                                            disabled={missionForm.data.steps.length <= 3}
                                            onClick={() => removeStep(index)}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                        </Button>
                                    </div>
                                    {stepErrors[`steps.${index}.text_id`] && (
                                        <p role="alert" className="mt-1 text-xs text-destructive">
                                            {stepErrors[`steps.${index}.text_id`]}
                                        </p>
                                    )}
                                </div>
                            ))}
                            {missionForm.errors.steps && (
                                <p role="alert" className="mt-1 text-xs text-destructive">
                                    {missionForm.errors.steps}
                                </p>
                            )}
                        </div>
                    </fieldset>

                    <fieldset className="space-y-3 border-t border-border-hairline pt-4">
                        <legend className="font-display text-sm font-medium text-brand-navy">
                            {t.admin.sectionEn}
                        </legend>
                        <div>
                            <label htmlFor="mission_title_en" className="block text-xs font-medium text-brand-navy">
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
                            <label htmlFor="mission_summary_en" className="block text-xs font-medium text-brand-navy">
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
                        <div>
                            <label htmlFor="mission_objective_en" className="block text-xs font-medium text-brand-navy">
                                {t.admin.labelObjectiveEn}
                            </label>
                            <textarea
                                id="mission_objective_en"
                                rows={2}
                                required
                                aria-invalid={Boolean(missionForm.errors.objective_en)}
                                value={missionForm.data.objective_en}
                                onChange={(e) => missionForm.setData('objective_en', e.target.value)}
                                className="mt-1 w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                            />
                            {missionForm.errors.objective_en && (
                                <p role="alert" className="mt-1 text-xs text-destructive">
                                    {missionForm.errors.objective_en}
                                </p>
                            )}
                        </div>
                        <div>
                            <label
                                htmlFor="mission_evidence_prompt_en"
                                className="block text-xs font-medium text-brand-navy"
                            >
                                {t.admin.labelEvidencePromptEn}
                            </label>
                            <input
                                id="mission_evidence_prompt_en"
                                type="text"
                                required
                                aria-invalid={Boolean(missionForm.errors.evidence_prompt_en)}
                                value={missionForm.data.evidence_prompt_en}
                                onChange={(e) => missionForm.setData('evidence_prompt_en', e.target.value)}
                                className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                            />
                            {missionForm.errors.evidence_prompt_en && (
                                <p role="alert" className="mt-1 text-xs text-destructive">
                                    {missionForm.errors.evidence_prompt_en}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            {missionForm.data.steps.map((step, index) => (
                                <div key={`step-en-${index}`}>
                                    <label
                                        htmlFor={`mission_step_${index}_en`}
                                        className="block text-xs font-medium text-brand-navy"
                                    >
                                        {`${t.admin.stepWord} ${index + 1} (EN)`}
                                    </label>
                                    <input
                                        id={`mission_step_${index}_en`}
                                        type="text"
                                        required
                                        aria-invalid={Boolean(stepErrors[`steps.${index}.text_en`])}
                                        value={step.text_en}
                                        onChange={(e) => updateStep(index, 'text_en', e.target.value)}
                                        className="mt-1 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 text-sm"
                                    />
                                    {stepErrors[`steps.${index}.text_en`] && (
                                        <p role="alert" className="mt-1 text-xs text-destructive">
                                            {stepErrors[`steps.${index}.text_en`]}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </fieldset>

                    <div className="flex justify-end gap-2 border-t border-border-hairline pt-4">
                        <Button type="button" variant="outline" size="sm" onClick={closeMissionModal}>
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
