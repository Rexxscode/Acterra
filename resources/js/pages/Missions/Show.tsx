import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Clock,
    ExternalLink,
    FileCheck2,
    Info,
    Save,
    ShieldCheck,
    Upload,
    X,
    Zap,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { useOfflineDraft } from '@/hooks/useOfflineDraft';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { GSAP_EASE, gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import {
    abortMissionTransition,
    bindMissionHeader,
    consumeMissionTicketArrival,
    MISSION_TRANSITION,
} from '@/lib/missionTransition';
import { cn } from '@/lib/utils';
import type { Mission, Participation, SharedProps } from '@/types/models';

interface MissionShowProps {
    mission: Mission;
    participation: Participation | null;
}

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

function reflectionQualityIssue(text: string): boolean {
    const trimmed = text.trim();
    const words = trimmed.split(/\s+/).filter(Boolean);

    if (words.length < 8) return true;
    if (/(.)\1{3,}/u.test(trimmed)) return true;

    const chars = Array.from(trimmed.replace(/[^\p{L}\p{N}]/gu, ''));
    if (chars.length >= 8 && new Set(chars).size / chars.length < 0.25) return true;

    const uniqueWords = new Set(words.map((word) => word.toLowerCase()));
    if (words.length >= 8 && uniqueWords.size < 4) return true;

    return false;
}

export default function MissionShow({ mission, participation }: MissionShowProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, pick, locale } = useT();
    const isOnline = useOnlineStatus();
    const [arrivalElapsed, setArrivalElapsed] = useState<number | null>(() => {
        const arrival = consumeMissionTicketArrival();
        return arrival ? arrival.elapsed : null;
    });
    const transitioning = arrivalElapsed !== null;
    const headerRef = useRef<HTMLElement | null>(null);

    useLayoutEffect(() => {
        if (arrivalElapsed === null) return;
        const header = headerRef.current;
        if (header) {
            bindMissionHeader(header);
        }
        const remaining = Math.max(0, MISSION_TRANSITION.totalDuration - arrivalElapsed);
        const timer = window.setTimeout(() => setArrivalElapsed(null), remaining);
        return () => {
            window.clearTimeout(timer);
            abortMissionTransition();
        };
    }, []);

    const revealDelay = (baseMs: number): string | undefined =>
        arrivalElapsed === null ? undefined : `${Math.round(baseMs - arrivalElapsed)}ms`;

    const userId = auth.user?.id ?? 'guest';
    const steps = mission.steps ?? [];
    const serverStepIds = participation?.completed_step_ids ?? [];
    const serverStepKey = serverStepIds.join(',');
    const offlineStepsKey = `acterra_steps_u${userId}_${mission.slug}`;
    const pendingSyncKey = `acterra_steps_pending_u${userId}_${mission.slug}`;

    const [completedStepIds, setCompletedStepIds] = useState<number[]>(() => {
        if (typeof window === 'undefined') {
            return serverStepIds;
        }
        try {
            const pendingRaw = window.localStorage.getItem(pendingSyncKey);
            const pending: number[] = pendingRaw ? (JSON.parse(pendingRaw) as number[]) : [];
            if (pending.length > 0) {
                const cachedRaw = window.localStorage.getItem(offlineStepsKey);
                if (cachedRaw) {
                    return JSON.parse(cachedRaw) as number[];
                }
            }
        } catch {
            // Ignore storage errors
        }
        return serverStepIds;
    });
    const [pendingSyncSteps, setPendingSyncSteps] = useState<number[]>(() => {
        if (typeof window === 'undefined') {
            return [];
        }
        try {
            const raw = window.localStorage.getItem(pendingSyncKey);
            return raw ? (JSON.parse(raw) as number[]) : [];
        } catch {
            return [];
        }
    });
    const [startingMission, setStartingMission] = useState(false);
    const [fileSizeError, setFileSizeError] = useState<string | null>(null);
    const [syncRetryTick, setSyncRetryTick] = useState(0);
    const syncRetryTimer = useRef<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (pendingSyncSteps.length === 0) {
            setCompletedStepIds(serverStepIds);
        }
    }, [participation?.id, serverStepKey, pendingSyncSteps.length]);

    useEffect(() => {
        if (!isOnline || pendingSyncSteps.length === 0 || !auth.user || !participation) {
            if (syncRetryTimer.current !== null) {
                window.clearTimeout(syncRetryTimer.current);
                syncRetryTimer.current = null;
            }
            return;
        }
        const nextStepId = pendingSyncSteps[0];
        router.patch(
            `/missions/${mission.slug}/steps`,
            { step_id: nextStepId },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    if (syncRetryTimer.current !== null) {
                        window.clearTimeout(syncRetryTimer.current);
                        syncRetryTimer.current = null;
                    }
                    setPendingSyncSteps((prev) => {
                        const remaining = prev.slice(1);
                        try {
                            if (remaining.length === 0) {
                                window.localStorage.removeItem(pendingSyncKey);
                                window.localStorage.removeItem(offlineStepsKey);
                            } else {
                                window.localStorage.setItem(pendingSyncKey, JSON.stringify(remaining));
                            }
                        } catch {
                            // Ignore
                        }
                        return remaining;
                    });
                },
                onError: () => {
                    if (syncRetryTimer.current !== null) {
                        window.clearTimeout(syncRetryTimer.current);
                    }
                    syncRetryTimer.current = window.setTimeout(() => {
                        syncRetryTimer.current = null;
                        setSyncRetryTick((tick) => tick + 1);
                    }, 5000);
                },
            },
        );

        return () => {
            if (syncRetryTimer.current !== null) {
                window.clearTimeout(syncRetryTimer.current);
                syncRetryTimer.current = null;
            }
        };
    }, [
        isOnline,
        pendingSyncSteps,
        auth.user,
        participation,
        mission.slug,
        pendingSyncKey,
        offlineStepsKey,
        syncRetryTick,
    ]);

    const allStepsDone = steps.length > 0 && steps.every((s) => completedStepIds.includes(s.id));
    const isApproved = participation?.status === 'approved';
    const isUnderReview = participation?.status === 'under_review';
    const isRevision = participation?.status === 'revision_requested';
    const submissionHistory = participation?.submissions ?? [];
    const canSubmit = Boolean(auth.user && participation && !isApproved && !isUnderReview);

    const draftKey = `acterra_draft_u${userId}_${mission.slug}`;
    const { value: draft, setValue: setDraft, savedAt, clearDraft } = useOfflineDraft(draftKey, {
        reflection_text: participation?.latest_submission?.reflection_text ?? '',
        evidence_url: participation?.latest_submission?.evidence_url ?? '',
    });

    const form = useForm<{
        reflection_text: string;
        evidence_url: string;
        attachment: File | null;
    }>({
        reflection_text: draft.reflection_text,
        evidence_url: draft.evidence_url,
        attachment: null,
    });

    const prevDraftKeyRef = useRef(draftKey);
    useEffect(() => {
        if (prevDraftKeyRef.current !== draftKey) {
            prevDraftKeyRef.current = draftKey;
            form.setData({
                reflection_text: draft.reflection_text,
                evidence_url: draft.evidence_url,
                attachment: null,
            });
        }
    }, [draftKey, draft.reflection_text, draft.evidence_url]);

    const isAdminReview = mission.verification_mode === 'admin_review';
    const isInstant = mission.verification_mode === 'instant';
    const evidenceMissing =
        isAdminReview && form.data.evidence_url.trim() === '' && form.data.attachment === null;
    const reflectionInvalid =
        isInstant &&
        form.data.reflection_text.trim().length > 0 &&
        reflectionQualityIssue(form.data.reflection_text);

    const updateReflection = (nextVal: string) => {
        form.setData('reflection_text', nextVal);
        setDraft({
            reflection_text: nextVal,
            evidence_url: form.data.evidence_url,
        });
    };

    const updateEvidenceUrl = (nextVal: string) => {
        form.setData('evidence_url', nextVal);
        setDraft({
            reflection_text: form.data.reflection_text,
            evidence_url: nextVal,
        });
    };

    const handleFileChange = (file: File | null) => {
        if (file && file.size > MAX_ATTACHMENT_BYTES) {
            setFileSizeError(t.missions.fileTooLarge);
            form.setData('attachment', null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            return;
        }
        setFileSizeError(null);
        form.setData('attachment', file);
    };

    const clearSelectedFile = () => {
        setFileSizeError(null);
        form.setData('attachment', null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const queueOfflineStep = (stepId: number, nextIds: number[]) => {
        setPendingSyncSteps((prev) => {
            const nextQueue = prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId];
            try {
                window.localStorage.setItem(offlineStepsKey, JSON.stringify(nextIds));
                window.localStorage.setItem(pendingSyncKey, JSON.stringify(nextQueue));
            } catch {
                // Ignore
            }
            return nextQueue;
        });
    };

    const handleToggleStep = (stepId: number) => {
        if (!auth.user || isApproved || isUnderReview) {
            return;
        }
        const nextIds = completedStepIds.includes(stepId)
            ? completedStepIds.filter((id) => id !== stepId)
            : [...completedStepIds, stepId];

        setCompletedStepIds(nextIds);

        if (!isOnline) {
            queueOfflineStep(stepId, nextIds);
            return;
        }

        router.patch(
            `/missions/${mission.slug}/steps`,
            { step_id: stepId },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => {
                    queueOfflineStep(stepId, nextIds);
                },
            },
        );
    };

    const handleStartMission = () => {
        setStartingMission(true);
        router.post(
            `/missions/${mission.slug}/start`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setStartingMission(false),
            },
        );
    };

    const handleSubmitEvidence = (e: FormEvent) => {
        e.preventDefault();
        if (!allStepsDone || reflectionInvalid || evidenceMissing) return;
        form.post(`/missions/${mission.slug}/submit`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => clearDraft(),
        });
    };

    const progressPct = steps.length ? Math.round((completedStepIds.length / steps.length) * 100) : 0;
    const reflectionLen = form.data.reflection_text.trim().length;
    const progressBarRef = useRef<HTMLDivElement>(null);
    const previousProgressRef = useRef(0);

    useGSAP(
        () => {
            const bar = progressBarRef.current;
            if (!bar) return;

            const previousPct = previousProgressRef.current;
            previousProgressRef.current = progressPct;

            if (prefersReducedMotion()) {
                gsap.set(bar, { scaleX: progressPct / 100 });
                return;
            }

            gsap.fromTo(
                bar,
                { scaleX: previousPct / 100 },
                {
                    scaleX: progressPct / 100,
                    duration: previousPct === progressPct ? 0 : 0.55,
                    delay:
                        previousPct === 0 && transitioning
                            ? Math.max(0, (MISSION_TRANSITION.pointsDelay - (arrivalElapsed ?? 0)) / 1000)
                            : 0,
                    ease: GSAP_EASE.out,
                    overwrite: true,
                },
            );
        },
        { dependencies: [progressPct], scope: progressBarRef },
    );

    return (
        <AppLayout>
            <Head title={pick(mission.title_id, mission.title_en)} />

            <div
                className={cn(
                    'mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-10',
                    transitioning && 'mission-transition',
                )}
            >
                <Link
                    href="/missions"
                    className="mission-back-link inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-muted hover:text-brand-navy"
                    style={{ animationDelay: revealDelay(MISSION_TRANSITION.backLinkDelay) }}
                >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    {t.common.back} · {t.missions.title}
                </Link>

                {/* Mission Header Ticket */}
                <section
                    ref={headerRef}
                    data-reveal="up"
                    className="mission-header mt-2 rounded-xl border border-border-hairline bg-surface-card"
                >
                    <div className="p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <CategoryBadge category={mission.category} />
                                <span className="font-mono text-xs text-ink-muted">{mission.code}</span>
                                <Badge variant="neutral">{t.difficulties[mission.difficulty]}</Badge>
                            </div>
                            <div
                                className="mission-reveal-points font-mono text-xl font-medium text-brand-navy tabular-nums"
                                style={{ animationDelay: revealDelay(MISSION_TRANSITION.pointsDelay) }}
                            >
                                +{mission.points}{' '}
                                <span className="font-sans text-xs text-ink-muted">{t.common.points}</span>
                            </div>
                        </div>

                        <h1 className="mt-4 font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy sm:text-3xl">
                            {pick(mission.title_id, mission.title_en)}
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-ink-body sm:text-base">
                            {pick(mission.summary_id, mission.summary_en)}
                        </p>

                        <div
                            className="mission-reveal-meta mt-5 flex flex-wrap items-center gap-4 text-xs text-ink-muted"
                            style={{ animationDelay: revealDelay(MISSION_TRANSITION.metaDelay) }}
                        >
                            <span className="inline-flex items-center gap-2">
                                <Clock className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                <span className="font-mono tabular-nums">{mission.estimated_minutes}</span>{' '}
                                {t.common.minutes}
                            </span>
                            <span className="inline-flex items-center gap-2">
                                {mission.verification_mode === 'admin_review' ? (
                                    <>
                                        <ShieldCheck className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                        <span className="inline-flex items-center gap-1.5 text-accent-amber-ink">
                                            {t.common.reviewMode}
                                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                            {t.common.verifiedGold}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <Zap className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                        <span className="inline-flex items-center gap-1.5 text-status-success-text">
                                            {t.common.instantMode}
                                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                            {t.common.standardStamp}
                                        </span>
                                    </>
                                )}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Mission Objective */}
                <section
                    className="mission-reveal mt-6 rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8"
                    style={{ animationDelay: revealDelay(MISSION_TRANSITION.objectiveDelay) }}
                >
                    <h2 className="font-display text-xl font-medium text-brand-navy">{t.missions.objectiveTitle}</h2>
                    <p className="mt-2 text-sm leading-6 text-ink-body sm:text-base">
                        {pick(mission.objective_id, mission.objective_en)}
                    </p>
                </section>

                {/* Status Notices */}
                {isApproved && (
                    <div
                        role="status"
                        className="mission-reveal mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-status-success-border bg-status-success-soft px-5 py-4 text-sm font-medium text-status-success-text"
                        style={{ animationDelay: revealDelay(MISSION_TRANSITION.statusDelay) }}
                    >
                        <span className="inline-flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                            {t.missions.approvedNotice}
                        </span>
                        <Button asChild size="sm" variant="success">
                            <Link href="/passport">{t.nav.passport}</Link>
                        </Button>
                    </div>
                )}

                {isUnderReview && (
                    <div
                        role="status"
                        className="mission-reveal mt-5 rounded-xl border border-accent-amber/50 bg-accent-amber-soft px-5 py-4 text-sm text-accent-amber-ink"
                        style={{ animationDelay: revealDelay(MISSION_TRANSITION.statusDelay) }}
                    >
                        <p className="flex items-start gap-2 font-medium">
                            <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                            <span>{t.missions.underReviewNotice}</span>
                        </p>
                        <p className="mt-2 flex items-start gap-2 border-t border-accent-amber-ink/15 pt-2 text-xs">
                            <Info className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                            <span>{t.missions.underReviewJudgeHint}</span>
                        </p>
                    </div>
                )}

                {isRevision && participation?.latest_submission?.reviewer_feedback && (
                    <div
                        role="alert"
                        className="mission-reveal mt-5 rounded-xl border border-status-danger-border bg-status-danger-soft px-5 py-4 text-sm text-destructive"
                        style={{ animationDelay: revealDelay(MISSION_TRANSITION.statusDelay) }}
                    >
                        <p className="flex items-center gap-2 font-medium">
                            <AlertCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                            {t.missions.mentorFeedbackTitle}
                        </p>
                        <p className="mt-1">{participation.latest_submission.reviewer_feedback}</p>
                    </div>
                )}

                {/* Action Steps Checklist */}
                <section
                    className="mission-reveal mt-6 rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8"
                    style={{ animationDelay: revealDelay(MISSION_TRANSITION.stepsDelay) }}
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-display text-xl font-medium text-brand-navy">{t.missions.stepsTitle}</h2>
                        <span className="font-mono text-xs text-brand-blue tabular-nums">
                            {completedStepIds.length}/{steps.length} {t.missions.stepsProgress}
                        </span>
                    </div>

                    {/* GPU-composited progress bar */}
                    <div
                        role="progressbar"
                        aria-label={t.missions.stepsTitle}
                        aria-valuenow={progressPct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted"
                    >
                        <div ref={progressBarRef} className="h-full w-full origin-left rounded-full bg-brand-blue" />
                    </div>

                    {pendingSyncSteps.length > 0 && (
                        <p role="status" aria-live="polite" className="mt-3 text-xs font-medium text-accent-amber-ink">
                            {t.missions.offlineChecklistPending}
                        </p>
                    )}

                    {!auth.user ? (
                        <div className="mt-5">
                            <ol className="divide-y divide-border-hairline border-y border-border-hairline">
                                {steps.map((step, idx) => (
                                    <li
                                        key={step.id}
                                        data-reveal="up"
                                        data-reveal-delay={Math.min(idx * 60, 240)}
                                        className="flex items-start gap-3 py-4 text-sm text-ink-body"
                                    >
                                        <span className="font-mono text-xs text-ink-muted tabular-nums">
                                            0{step.step_order}
                                        </span>
                                        <span>{pick(step.text_id, step.text_en)}</span>
                                    </li>
                                ))}
                            </ol>
                            <div className="mt-5">
                                <Button asChild variant="primary">
                                    <Link href={`/login?redirect=${encodeURIComponent(`/missions/${mission.slug}`)}`}>
                                        {t.missions.loginToStart}
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    ) : !participation ? (
                        <div className="mt-5">
                            <ol className="divide-y divide-border-hairline border-y border-border-hairline">
                                {steps.map((step, idx) => (
                                    <li
                                        key={step.id}
                                        data-reveal="up"
                                        data-reveal-delay={Math.min(idx * 60, 240)}
                                        className="flex items-start gap-3 py-4 text-sm text-ink-body"
                                    >
                                        <span className="font-mono text-xs text-ink-muted tabular-nums">
                                            0{step.step_order}
                                        </span>
                                        <span>{pick(step.text_id, step.text_en)}</span>
                                    </li>
                                ))}
                            </ol>
                            <div className="mt-5">
                                <Button
                                    type="button"
                                    variant="primary"
                                    size="lg"
                                    disabled={startingMission}
                                    onClick={handleStartMission}
                                >
                                    {startingMission ? t.common.processing : t.missions.startMissionBtn}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <ul className="mt-5 divide-y divide-border-hairline border-y border-border-hairline">
                            {steps.map((step, idx) => {
                                const checked = completedStepIds.includes(step.id);
                                return (
                                    <li
                                        key={step.id}
                                        data-reveal="up"
                                        data-reveal-delay={Math.min(idx * 60, 240)}
                                    >
                                        <label
                                            className={cn(
                                                'flex min-h-12 cursor-pointer items-start gap-3 px-2 py-3 text-sm transition-colors duration-150',
                                                checked
                                                    ? 'bg-status-success-soft/50 text-brand-navy'
                                                    : 'hover:bg-surface-bg/70',
                                                isApproved && 'cursor-default',
                                            )}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                disabled={isApproved || isUnderReview}
                                                onChange={() => handleToggleStep(step.id)}
                                                className="mt-0.5 h-5 w-5 shrink-0 rounded border-input accent-brand-blue"
                                            />
                                            <span className={cn(checked && 'line-through opacity-80')}>
                                                {pick(step.text_id, step.text_en)}
                                            </span>
                                        </label>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                {/* Reflection & Evidence Submission Form */}
                {canSubmit && (
                    <section
                        className="mission-reveal mt-6 rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8"
                        style={{ animationDelay: revealDelay(MISSION_TRANSITION.formDelay) }}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="font-display text-xl font-medium text-brand-navy">
                                {t.missions.evidenceTitle}
                            </h2>
                            {savedAt && (
                                <span
                                    role="status"
                                    aria-live="polite"
                                    className="inline-flex items-center gap-2 text-xs text-status-success-text"
                                >
                                    <Save className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                    {t.missions.draftSavedLocally} ({savedAt})
                                </span>
                            )}
                        </div>

                        <p className="mt-2 text-sm text-ink-muted">
                            {pick(mission.evidence_prompt_id, mission.evidence_prompt_en)}
                        </p>

                        <form onSubmit={handleSubmitEvidence} className="mt-5 space-y-4">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <label
                                        htmlFor="reflection_text"
                                        className="block text-sm font-medium text-brand-navy"
                                    >
                                        {t.missions.reflectionLabel}
                                    </label>
                                    <span
                                        className={cn(
                                            'font-mono text-xs tabular-nums',
                                            reflectionLen >= 20 ? 'text-status-success-text' : 'text-ink-muted',
                                        )}
                                    >
                                        {reflectionLen} / 20 {t.missions.charsCount}
                                    </span>
                                </div>
                                <textarea
                                    id="reflection_text"
                                    rows={4}
                                    required
                                    minLength={20}
                                    aria-invalid={Boolean(form.errors.reflection_text)}
                                    aria-describedby={form.errors.reflection_text ? 'reflection-error' : undefined}
                                    value={form.data.reflection_text}
                                    onChange={(e) => updateReflection(e.target.value)}
                                    placeholder={t.missions.reflectionPlaceholder}
                                    className="mt-2 w-full rounded-lg border border-input bg-surface-card p-3 text-sm text-ink-body"
                                />
                                {(form.errors.reflection_text || reflectionInvalid) && (
                                    <p id="reflection-error" role="alert" className="mt-1 text-xs text-destructive">
                                        {form.errors.reflection_text || t.missions.reflectionQualityError}
                                    </p>
                                )}
                            </div>

                            {isAdminReview && (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="evidence_url"
                                            className="block text-sm font-medium text-brand-navy"
                                        >
                                            {t.missions.evidenceUrlLabel}
                                        </label>
                                        <input
                                            id="evidence_url"
                                            type="url"
                                            placeholder="https://..."
                                            aria-invalid={Boolean(form.errors.evidence_url)}
                                            aria-describedby={form.errors.evidence_url ? 'evidence-url-error' : undefined}
                                            value={form.data.evidence_url}
                                            onChange={(e) => updateEvidenceUrl(e.target.value)}
                                            className="mt-2 min-h-11 w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                        />
                                        {form.errors.evidence_url && (
                                            <p id="evidence-url-error" role="alert" className="mt-1 text-xs text-destructive">
                                                {form.errors.evidence_url}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <span className="block text-sm font-medium text-brand-navy">
                                            {t.missions.attachmentLabel}
                                        </span>
                                        <div className="mt-2 flex items-center gap-2">
                                            <label
                                                htmlFor="attachment"
                                                className="flex min-h-11 flex-1 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input bg-surface-bg px-3 py-2 text-xs font-medium text-ink-muted hover:border-brand-blue focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-blue"
                                            >
                                                <Upload className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                                <span className="truncate">
                                                    {form.data.attachment
                                                        ? form.data.attachment.name
                                                        : 'JPG, PNG, WEBP, PDF'}
                                                </span>
                                                <input
                                                    ref={fileInputRef}
                                                    id="attachment"
                                                    type="file"
                                                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                                                    className="sr-only"
                                                    onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                                                />
                                            </label>
                                            {form.data.attachment && (
                                                <button
                                                    type="button"
                                                    onClick={clearSelectedFile}
                                                    aria-label={t.missions.removeFile}
                                                    title={t.missions.removeFile}
                                                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border-hairline bg-surface-card text-ink-muted hover:bg-status-danger-soft hover:text-destructive cursor-pointer"
                                                >
                                                    <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                                </button>
                                            )}
                                        </div>
                                        {(fileSizeError || form.errors.attachment) && (
                                            <p role="alert" className="mt-1 text-xs text-destructive">
                                                {fileSizeError || form.errors.attachment}
                                            </p>
                                        )}
                                    </div>
                                    {evidenceMissing && (
                                        <p role="status" className="text-xs font-medium text-accent-amber-ink sm:col-span-2">
                                            {t.missions.evidenceRequired}
                                        </p>
                                    )}
                                </div>
                            )}

                            {!allStepsDone && (
                                <p className="text-xs font-medium text-accent-amber-ink">
                                    {t.missions.completeStepsFirst}
                                </p>
                            )}

                            {(form.errors as Record<string, string | undefined>).step_id && (
                                <p role="alert" className="text-xs font-medium text-destructive">
                                    {(form.errors as Record<string, string | undefined>).step_id}
                                </p>
                            )}

                            <Button
                                type="submit"
                                size="lg"
                                variant={isInstant ? 'success' : 'primary'}
                                disabled={!allStepsDone || form.processing || reflectionInvalid || evidenceMissing}
                                className="w-full sm:w-auto"
                            >
                                {form.processing
                                    ? t.common.loading
                                    : isRevision
                                      ? t.missions.resubmitBtn
                                      : mission.verification_mode === 'instant'
                                        ? t.missions.claimInstantBtn
                                        : t.missions.submitReviewBtn}
                            </Button>
                        </form>
                    </section>
                )}

                {/* Existing Submission Record */}
                {participation?.latest_submission && (isApproved || isUnderReview) && (
                    <section
                        className="mission-reveal mt-6 rounded-xl border border-border-hairline bg-surface-card p-6"
                        style={{ animationDelay: revealDelay(MISSION_TRANSITION.submissionDelay) }}
                    >
                        <h2 className="font-display text-base font-medium text-brand-navy">
                            {t.missions.evidenceTitle}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-ink-body">
                            {participation.latest_submission.reflection_text}
                        </p>
                        {participation.latest_submission.evidence_url && (
                            <a
                                href={participation.latest_submission.evidence_url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 inline-flex min-h-11 items-center gap-2 text-xs font-medium text-brand-blue hover:underline sm:min-h-0"
                            >
                                <ExternalLink className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                {participation.latest_submission.evidence_url}
                            </a>
                        )}
                        {participation.latest_submission.attachment_path && (
                            <a
                                href={participation.latest_submission.attachment_path}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 inline-flex min-h-11 items-center gap-2 text-xs font-medium text-status-teal hover:underline sm:min-h-0"
                            >
                                <ExternalLink className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                {t.common.attachment}
                            </a>
                        )}
                        {participation.latest_submission.reviewer_feedback && (
                            <div className="mt-4 border-t border-border-hairline pt-3">
                                <p className="text-xs font-medium text-status-success-text">
                                    {t.missions.mentorFeedbackTitle}
                                </p>
                                <p className="mt-1 text-sm text-ink-body">
                                    {participation.latest_submission.reviewer_feedback}
                                </p>
                            </div>
                        )}
                    </section>
                )}

                {/* Full Submission History & Mentor Notes */}
                {submissionHistory.length > 1 && (
                    <section
                        className="mission-reveal mt-6 rounded-xl border border-border-hairline bg-surface-card p-6"
                        style={{ animationDelay: revealDelay(MISSION_TRANSITION.historyDelay) }}
                    >
                        <h2 className="font-display text-base font-medium text-brand-navy">
                            {t.missions.submissionHistoryTitle}
                        </h2>
                        <ol className="mt-3 divide-y divide-border-hairline">
                            {submissionHistory.map((entry, idx) => {
                                const statusLabel =
                                    entry.status === 'approved'
                                        ? t.statuses.approved
                                        : entry.status === 'revision_requested'
                                          ? t.statuses.revision_requested
                                          : t.statuses.under_review;

                                return (
                                    <li
                                        key={entry.id}
                                        data-reveal="up"
                                        data-reveal-delay={Math.min(idx * 60, 240)}
                                        className="py-3 first:pt-0 last:pb-0"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <Badge
                                                variant={
                                                    entry.status === 'approved'
                                                        ? 'success'
                                                        : entry.status === 'revision_requested'
                                                          ? 'danger'
                                                          : 'amber'
                                                }
                                            >
                                                {statusLabel}
                                            </Badge>
                                            {entry.created_at && (
                                                <span className="font-mono text-xs text-ink-muted tabular-nums">
                                                    {new Date(entry.created_at).toLocaleString(
                                                        locale === 'en' ? 'en-GB' : 'id-ID',
                                                        {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                        },
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                        {entry.reviewer_feedback && (
                                            <p className="mt-2 text-xs leading-relaxed text-ink-body">
                                                <span className="font-medium text-brand-navy">
                                                    {t.missions.mentorFeedbackTitle}:
                                                </span>{' '}
                                                {entry.reviewer_feedback}
                                            </p>
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
