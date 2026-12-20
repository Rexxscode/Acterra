import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Clock,
    ExternalLink,
    FileCheck2,
    Save,
    ShieldCheck,
    Upload,
    Zap,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { useOfflineDraft } from '@/hooks/useOfflineDraft';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { Mission, Participation, SharedProps } from '@/types/models';

interface MissionShowProps {
    mission: Mission;
    participation: Participation | null;
}

export default function MissionShow({ mission, participation }: MissionShowProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, pick } = useT();

    const steps = mission.steps ?? [];
    const serverStepIds = participation?.completed_step_ids ?? [];
    const [completedStepIds, setCompletedStepIds] = useState<number[]>(serverStepIds);

    useEffect(() => {
        setCompletedStepIds(participation?.completed_step_ids ?? []);
    }, [participation?.id, JSON.stringify(participation?.completed_step_ids ?? [])]);

    const allStepsDone = steps.length > 0 && steps.every((s) => completedStepIds.includes(s.id));
    const isApproved = participation?.status === 'approved';
    const isUnderReview = participation?.status === 'under_review';
    const isRevision = participation?.status === 'revision_requested';
    const canSubmit = Boolean(auth.user && participation && !isApproved && !isUnderReview);

    const draftKey = `acterra_draft_${mission.slug}`;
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

    useEffect(() => {
        setDraft({
            reflection_text: form.data.reflection_text,
            evidence_url: form.data.evidence_url,
        });
    }, [form.data.reflection_text, form.data.evidence_url]);

    const handleToggleStep = (stepId: number) => {
        if (!auth.user || isApproved || isUnderReview) {
            return;
        }
        setCompletedStepIds((prev) =>
            prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
        );
        router.patch(
            `/missions/${mission.slug}/steps`,
            { step_id: stepId },
            { preserveScroll: true, preserveState: true },
        );
    };

    const handleSubmitEvidence = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/missions/${mission.slug}/submit`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => clearDraft(),
        });
    };

    return (
        <AppLayout>
            <Head title={pick(mission.title_id, mission.title_en)} />

            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-10">
                <Link
                    href="/missions"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand-navy"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    {t.common.back} · {t.missions.title}
                </Link>

                {/* Mission Header Ticket */}
                <section className="mt-4 overflow-hidden rounded-xl border border-border-hairline bg-surface-card">
                    <div className="p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <CategoryBadge category={mission.category} />
                                <span className="font-mono text-xs font-semibold text-ink-muted">{mission.code}</span>
                                <Badge variant="neutral">{t.difficulties[mission.difficulty]}</Badge>
                            </div>
                            <div className="font-mono text-xl font-bold text-brand-navy tabular-nums">
                                +{mission.points}{' '}
                                <span className="text-xs font-medium text-ink-muted">{t.common.points}</span>
                            </div>
                        </div>

                        <h1 className="mt-4 font-display text-2xl font-extrabold text-brand-navy sm:text-3xl">
                            {pick(mission.title_id, mission.title_en)}
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-ink-body sm:text-base">
                            {pick(mission.summary_id, mission.summary_en)}
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-semibold text-ink-muted">
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-4 w-4 text-brand-navy" aria-hidden="true" />
                                <span className="font-mono tabular-nums">{mission.estimated_minutes}</span>{' '}
                                {t.common.minutes}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                {mission.verification_mode === 'admin_review' ? (
                                    <>
                                        <ShieldCheck className="h-4 w-4 text-accent-amber-ink" aria-hidden="true" />
                                        <span className="text-accent-amber-ink">
                                            {t.common.reviewMode} → {t.common.verifiedGold}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <Zap className="h-4 w-4 text-status-success-text" aria-hidden="true" />
                                        <span className="text-status-success-text">
                                            {t.common.instantMode} → {t.common.standardStamp}
                                        </span>
                                    </>
                                )}
                            </span>
                        </div>
                    </div>

                    <div className="border-t border-border-hairline bg-surface-bg/70 px-6 py-4 sm:px-8">
                        <h2 className="font-display text-sm font-bold text-brand-navy">{t.missions.objectiveTitle}</h2>
                        <p className="mt-1 text-sm leading-relaxed text-ink-body">
                            {pick(mission.objective_id, mission.objective_en)}
                        </p>
                    </div>
                </section>

                {/* Status Notices */}
                {isApproved && (
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-status-success-soft px-5 py-4 text-sm font-medium text-status-success-text">
                        <span className="inline-flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                            {t.missions.approvedNotice}
                        </span>
                        <Button asChild size="sm" variant="success">
                            <Link href="/passport">{t.nav.passport}</Link>
                        </Button>
                    </div>
                )}

                {isUnderReview && (
                    <div className="mt-5 rounded-xl border border-amber-300 bg-accent-amber-soft px-5 py-4 text-sm font-medium text-accent-amber-ink">
                        <p className="flex items-start gap-2">
                            <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                            <span>{t.missions.underReviewNotice}</span>
                        </p>
                    </div>
                )}

                {isRevision && participation?.latest_submission?.reviewer_feedback && (
                    <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-destructive">
                        <p className="flex items-center gap-2 font-bold">
                            <AlertCircle className="h-4 w-4" aria-hidden="true" />
                            {t.missions.mentorFeedbackTitle}
                        </p>
                        <p className="mt-1">{participation.latest_submission.reviewer_feedback}</p>
                    </div>
                )}

                {/* Action Steps Checklist */}
                <section className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-display text-xl font-extrabold text-brand-navy">{t.missions.stepsTitle}</h2>
                        <span className="font-mono text-xs font-semibold text-brand-blue tabular-nums">
                            {completedStepIds.length}/{steps.length} {t.missions.stepsProgress}
                        </span>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-brand-blue transition-all duration-150"
                            style={{
                                width: `${steps.length ? Math.round((completedStepIds.length / steps.length) * 100) : 0}%`,
                            }}
                        />
                    </div>

                    {!auth.user ? (
                        <div className="mt-6">
                            <ol className="space-y-3">
                                {steps.map((step) => (
                                    <li
                                        key={step.id}
                                        className="flex items-start gap-3 rounded-lg border border-border-hairline bg-surface-bg p-3.5 text-sm text-ink-body"
                                    >
                                        <span className="font-mono text-xs font-bold text-brand-blue">
                                            0{step.step_order}
                                        </span>
                                        <span>{pick(step.text_id, step.text_en)}</span>
                                    </li>
                                ))}
                            </ol>
                            <div className="mt-5">
                                <Button asChild variant="primary">
                                    <Link href="/login">{t.missions.loginToStart}</Link>
                                </Button>
                            </div>
                        </div>
                    ) : !participation ? (
                        <div className="mt-6">
                            <ol className="space-y-3">
                                {steps.map((step) => (
                                    <li
                                        key={step.id}
                                        className="flex items-start gap-3 rounded-lg border border-border-hairline bg-surface-bg p-3.5 text-sm text-ink-body"
                                    >
                                        <span className="font-mono text-xs font-bold text-brand-blue">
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
                                    onClick={() => router.post(`/missions/${mission.slug}/start`, {}, { preserveScroll: true })}
                                >
                                    {t.missions.startMissionBtn}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <ul className="mt-5 space-y-2.5">
                            {steps.map((step) => {
                                const checked = completedStepIds.includes(step.id);
                                return (
                                    <li key={step.id}>
                                        <label
                                            className={cn(
                                                'flex min-h-[48px] cursor-pointer items-start gap-3 rounded-lg border p-3.5 text-sm transition-colors',
                                                checked
                                                    ? 'border-emerald-200 bg-status-success-soft/60 text-brand-navy'
                                                    : 'border-border-hairline bg-surface-bg hover:border-brand-blue/50',
                                                isApproved && 'cursor-default',
                                            )}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                disabled={isApproved || isUnderReview}
                                                onChange={() => handleToggleStep(step.id)}
                                                className="mt-0.5 h-5 w-5 rounded border-input accent-brand-blue"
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
                    <section className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="font-display text-xl font-extrabold text-brand-navy">
                                {t.missions.evidenceTitle}
                            </h2>
                            {savedAt && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-status-success-text">
                                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                                    {t.missions.draftSavedLocally} ({savedAt})
                                </span>
                            )}
                        </div>

                        <p className="mt-1.5 text-sm text-ink-muted">
                            {pick(mission.evidence_prompt_id, mission.evidence_prompt_en)}
                        </p>

                        <form onSubmit={handleSubmitEvidence} className="mt-5 space-y-4">
                            <div>
                                <label htmlFor="reflection_text" className="block text-sm font-semibold text-brand-navy">
                                    {t.missions.reflectionLabel}
                                </label>
                                <textarea
                                    id="reflection_text"
                                    rows={4}
                                    required
                                    minLength={20}
                                    value={form.data.reflection_text}
                                    onChange={(e) => form.setData('reflection_text', e.target.value)}
                                    placeholder={t.missions.reflectionPlaceholder}
                                    className="mt-1.5 w-full rounded-lg border border-input bg-white p-3.5 text-sm text-ink-body"
                                />
                                {form.errors.reflection_text && (
                                    <p className="mt-1 text-xs font-medium text-destructive">
                                        {form.errors.reflection_text}
                                    </p>
                                )}
                            </div>

                            {mission.verification_mode === 'admin_review' && (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="evidence_url"
                                            className="block text-sm font-semibold text-brand-navy"
                                        >
                                            {t.missions.evidenceUrlLabel}
                                        </label>
                                        <input
                                            id="evidence_url"
                                            type="url"
                                            placeholder="https://..."
                                            value={form.data.evidence_url}
                                            onChange={(e) => form.setData('evidence_url', e.target.value)}
                                            className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm"
                                        />
                                        {form.errors.evidence_url && (
                                            <p className="mt-1 text-xs text-destructive">{form.errors.evidence_url}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="attachment"
                                            className="block text-sm font-semibold text-brand-navy"
                                        >
                                            {t.missions.attachmentLabel}
                                        </label>
                                        <label
                                            htmlFor="attachment"
                                            className="mt-1.5 flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input bg-surface-bg px-3.5 py-2 text-xs font-medium text-ink-muted hover:border-brand-blue"
                                        >
                                            <Upload className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                                            <span className="truncate">
                                                {form.data.attachment ? form.data.attachment.name : 'JPG, PNG, WEBP, PDF'}
                                            </span>
                                            <input
                                                id="attachment"
                                                type="file"
                                                accept=".jpg,.jpeg,.png,.webp,.pdf"
                                                className="sr-only"
                                                onChange={(e) => form.setData('attachment', e.target.files?.[0] ?? null)}
                                            />
                                        </label>
                                        {form.errors.attachment && (
                                            <p className="mt-1 text-xs text-destructive">{form.errors.attachment}</p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {!allStepsDone && (
                                <p className="text-xs font-semibold text-accent-amber-ink">
                                    {t.missions.completeStepsFirst}
                                </p>
                            )}

                            <Button
                                type="submit"
                                size="lg"
                                variant={mission.verification_mode === 'instant' ? 'success' : 'primary'}
                                disabled={!allStepsDone || form.processing}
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

                {/* Existing Submission Record (when Approved or Under Review) */}
                {participation?.latest_submission && (isApproved || isUnderReview) && (
                    <section className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-6">
                        <h2 className="font-display text-base font-bold text-brand-navy">{t.missions.evidenceTitle}</h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-body">
                            {participation.latest_submission.reflection_text}
                        </p>
                        {participation.latest_submission.evidence_url && (
                            <a
                                href={participation.latest_submission.evidence_url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:underline"
                            >
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                {participation.latest_submission.evidence_url}
                            </a>
                        )}
                        {participation.latest_submission.reviewer_feedback && (
                            <div className="mt-4 border-t border-border-hairline pt-3">
                                <p className="text-xs font-bold text-status-success-text">
                                    {t.missions.mentorFeedbackTitle}
                                </p>
                                <p className="mt-1 text-sm text-ink-body">
                                    {participation.latest_submission.reviewer_feedback}
                                </p>
                            </div>
                        )}
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
