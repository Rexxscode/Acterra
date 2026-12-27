import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Award,
    Building2,
    Camera,
    Globe2,
    HeartHandshake,
    LogOut,
    Trash2,
    TrendingUp,
    Users,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { countryLabel } from '@/components/ui/CategoryBadge';
import { CountUp } from '@/components/ui/CountUp';
import { Modal } from '@/components/ui/Modal';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { GSAP_EASE, gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import type { MissionCategory, SharedProps, Team, TeamMemberSummary } from '@/types/models';

interface TeamShowProps {
    team: Team;
}

const TEAM_LOGO_ACCEPT = 'image/jpeg,image/png,image/webp';
const TEAM_LOGO_MAX_BYTES = 2 * 1024 * 1024;

export default function TeamShow({ team }: TeamShowProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, pick } = useT();
    const isMyTeam = auth.user?.team_id === team.id;
    const isLeader = auth.user?.id === team.leader_id;
    const appreciatedIds = team.appreciated_recipient_ids ?? [];

    const [confirmAction, setConfirmAction] = useState<'switch' | 'leave' | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [appreciateTarget, setAppreciateTarget] = useState<TeamMemberSummary | null>(null);
    const appreciationForm = useForm({ recipient_id: 0, message: '' });
    const pageRef = useRef<HTMLDivElement>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [logoError, setLogoError] = useState<string | null>(null);
    const [logoBusy, setLogoBusy] = useState<'upload' | 'remove' | null>(null);

    useEffect(() => {
        return () => {
            if (logoPreview) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);

    useGSAP(
        () => {
            const root = pageRef.current;
            if (!root) return;

            const fills = gsap.utils.toArray<HTMLElement>('[data-progress-fill]', root);
            if (fills.length === 0) return;

            if (prefersReducedMotion()) {
                fills.forEach((fill) => {
                    gsap.set(fill, { scaleX: Number(fill.dataset.progressValue ?? 0) / 100 });
                });
                return;
            }

            fills.forEach((fill, idx) => {
                gsap.fromTo(
                    fill,
                    { scaleX: 0 },
                    {
                        scaleX: Number(fill.dataset.progressValue ?? 0) / 100,
                        duration: 0.75,
                        delay: 0.15 + idx * 0.08,
                        ease: GSAP_EASE.out,
                        scrollTrigger: {
                            trigger: fill,
                            start: 'top 90%',
                            once: true,
                        },
                    },
                );
            });
        },
        { scope: pageRef },
    );

    const openAppreciation = (member: TeamMemberSummary) => {
        appreciationForm.setData({ recipient_id: member.id, message: '' });
        appreciationForm.clearErrors();
        setAppreciateTarget(member);
    };

    const submitAppreciation = (e: FormEvent) => {
        e.preventDefault();
        if (!appreciateTarget) return;
        appreciationForm.post(`/teams/${team.slug}/appreciations`, {
            preserveScroll: true,
            onSuccess: () => {
                setAppreciateTarget(null);
                appreciationForm.reset();
            },
        });
    };

    const closeAppreciation = () => {
        setAppreciateTarget(null);
        appreciationForm.clearErrors();
    };

    const openLogoPicker = () => {
        setLogoError(null);
        logoInputRef.current?.click();
    };

    const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';

        if (!file) {
            return;
        }

        if (!TEAM_LOGO_ACCEPT.split(',').includes(file.type) || file.size > TEAM_LOGO_MAX_BYTES) {
            setLogoError(t.teams.logoInvalid);
            return;
        }

        setLogoError(null);
        setLogoBusy('upload');
        setLogoPreview(URL.createObjectURL(file));

        router.post(
            `/teams/${team.slug}/logo`,
            { logo: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    setLogoBusy(null);
                    setLogoPreview(null);
                },
                onSuccess: () => {
                    if (logoInputRef.current) {
                        logoInputRef.current.value = '';
                    }
                },
                onError: () => {
                    setLogoError(t.teams.logoInvalid);
                },
            },
        );
    };

    const handleLogoRemove = () => {
        setLogoError(null);
        setLogoBusy('remove');

        router.delete(`/teams/${team.slug}/logo`, {
            preserveScroll: true,
            onFinish: () => setLogoBusy(null),
            onError: () => setLogoError(t.teams.logoInvalid),
        });
    };

    const logoSrc = logoPreview ?? team.logo_url ?? null;
    const logoProcessing = logoBusy !== null;

    const totalBreakdown =
        team.category_breakdown.technology + team.category_breakdown.language + team.category_breakdown.leadership;

    const executeJoin = () => {
        setSubmitting(true);
        router.post(
            `/teams/${team.slug}/join`,
            {},
            {
                onFinish: () => {
                    setSubmitting(false);
                    setConfirmAction(null);
                },
            },
        );
    };

    const executeLeave = () => {
        setSubmitting(true);
        router.delete('/teams/leave', {
            onFinish: () => {
                setSubmitting(false);
                setConfirmAction(null);
            },
        });
    };

    const handleJoinClick = () => {
        if (auth.user?.team_id && auth.user.team_id !== team.id) {
            setConfirmAction('switch');
            return;
        }
        executeJoin();
    };

    return (
        <AppLayout>
            <Head title={team.name} />

            <div ref={pageRef} className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
                <Link
                    href="/teams"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-muted hover:text-brand-navy"
                >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    {t.common.back} · {t.teams.title}
                </Link>

                {/* Team Header Card */}
                <section
                    data-reveal="up"
                    className="mt-2 rounded-xl border border-brand-navy-solid bg-brand-navy-solid p-6 text-white sm:p-8"
                >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                            <div className="flex items-start gap-4">
                                <TeamLogo
                                    name={team.name}
                                    src={logoSrc}
                                    size="lg"
                                    className="border-white/20"
                                    fallbackClassName="border-white/20 bg-white/10 text-accent-amber"
                                />
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="font-display text-2xl font-medium tracking-[-0.015em] text-white sm:text-3xl">
                                            {team.name}
                                        </h1>
                                        {isMyTeam && <Badge variant="gold">{t.teams.currentTeamBadge}</Badge>}
                                    </div>
                                    <p className="mt-2 max-w-2xl text-sm leading-6 text-flap-muted">
                                        {pick(team.description_id, team.description_en)}
                                    </p>
                                </div>
                            </div>
                            {isLeader && (
                                <div className="mt-4">
                                    <input
                                        ref={logoInputRef}
                                        type="file"
                                        accept={TEAM_LOGO_ACCEPT}
                                        onChange={handleLogoChange}
                                        className="hidden"
                                        tabIndex={-1}
                                        aria-hidden="true"
                                    />
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={openLogoPicker}
                                            disabled={logoProcessing}
                                            className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                                        >
                                            <Camera className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                                            {logoBusy === 'upload'
                                                ? t.teams.logoUploading
                                                : team.logo_url
                                                  ? t.teams.logoChange
                                                  : t.teams.logoUpload}
                                        </Button>
                                        {team.logo_url && !logoProcessing && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={handleLogoRemove}
                                                className="text-white hover:bg-white/10 hover:text-white"
                                            >
                                                <Trash2 className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                                                {t.teams.logoRemove}
                                            </Button>
                                        )}
                                    </div>
                                    <p className="mt-2 text-xs leading-5 text-flap-muted">
                                        {t.teams.logoLeaderHint}
                                    </p>
                                    {logoError && (
                                        <p role="alert" className="mt-1 text-xs font-medium text-rose-300">
                                            {logoError}
                                        </p>
                                    )}
                                </div>
                            )}
                            <div className="mt-4 flex flex-wrap gap-2">
                                {team.schools.map((school) => (
                                    <span
                                        key={school}
                                        className="rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-xs text-flap-text"
                                    >
                                        {school}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {auth.user && !isMyTeam && (
                            <Button
                                type="button"
                                variant="amber"
                                disabled={submitting}
                                onClick={handleJoinClick}
                            >
                                {submitting ? t.common.processing : t.teams.joinTeamBtn}
                            </Button>
                        )}
                        {auth.user && isMyTeam && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={submitting}
                                onClick={() => setConfirmAction('leave')}
                                className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                            >
                                <LogOut className="h-4 w-4" aria-hidden="true" />
                                {t.teams.leaveTeamBtn}
                            </Button>
                        )}
                    </div>

                    <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 sm:grid-cols-4">
                        <div>
                            <dt className="text-xs text-flap-muted">{t.passport.totalPoints}</dt>
                            <dd className="mt-1 font-mono text-2xl font-medium text-accent-amber tabular-nums">
                                <CountUp value={team.total_points} />
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-flap-muted">{t.teams.growth7d}</dt>
                            <dd className="mt-1 inline-flex items-center gap-1.5 font-mono text-2xl font-medium text-status-live tabular-nums">
                                <TrendingUp className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />+
                                <CountUp value={team.points_last_7d} />
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-flap-muted">{t.teams.membersTitle}</dt>
                            <dd className="mt-1 inline-flex items-center gap-1.5 font-mono text-2xl font-medium text-white tabular-nums">
                                <Users className="h-4 w-4 text-flap-muted" strokeWidth={1.5} aria-hidden="true" />
                                <CountUp value={team.members_count} />
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-flap-muted">{t.auth.country}</dt>
                            <dd className="mt-1 inline-flex items-center gap-1.5 font-mono text-lg font-medium text-white">
                                <Globe2 className="h-4 w-4 text-flap-muted" strokeWidth={1.5} aria-hidden="true" />
                                {team.country_codes.map((code) => countryLabel(code, t.common.countryNames)).join(' · ')}
                            </dd>
                        </div>
                    </dl>
                </section>

                {/* Team Collaboration Profile */}
                <section
                    data-reveal="up"
                    data-reveal-delay="40"
                    aria-labelledby="team-collab-heading"
                    className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-6"
                >
                    <div>
                        <h2
                            id="team-collab-heading"
                            className="font-display text-lg font-semibold text-brand-navy"
                        >
                            {t.teams.collaborationTitle}
                        </h2>
                        <p className="mt-1 max-w-3xl text-sm leading-6 text-ink-muted">
                            {t.teams.collaborationSubtitle}
                        </p>
                    </div>

                    <div className="mt-5 grid gap-5 lg:grid-cols-12">
                        {/* School & Country Distribution */}
                        <div className="rounded-xl border border-border-hairline bg-surface-bg p-5 lg:col-span-4">
                            <div className="flex items-center gap-2">
                                <Building2
                                    className="h-4 w-4 shrink-0 text-ink-muted"
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                                <h3 className="font-display text-sm font-semibold text-brand-navy">
                                    {t.teams.schoolDistributionTitle}
                                </h3>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                                {team.country_distribution.map((country) => (
                                    <span
                                        key={country.country_code}
                                        className="inline-flex items-center gap-1.5 rounded-md border border-border-hairline bg-surface-card px-2 py-1 text-xs font-medium text-brand-navy"
                                    >
                                        <Globe2
                                            className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                                            strokeWidth={1.6}
                                            aria-hidden="true"
                                        />
                                        {countryLabel(country.country_code, t.common.countryNames)}
                                        <span className="font-mono text-ink-muted tabular-nums">
                                            · {country.members_count}
                                        </span>
                                    </span>
                                ))}
                            </div>
                            <ul className="mt-4 space-y-2.5">
                                {team.school_distribution.map((school) => (
                                    <li
                                        key={`${school.school_name}-${school.country_code}`}
                                        className="rounded-lg border border-border-hairline bg-surface-card px-3 py-2.5"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-semibold text-brand-navy">
                                                    {school.school_name}
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-ink-muted">
                                                    {countryLabel(school.country_code, t.common.countryNames)}
                                                </p>
                                            </div>
                                            <span className="shrink-0 rounded-md bg-info-soft px-2 py-0.5 font-mono text-[11px] font-medium text-brand-blue tabular-nums">
                                                {school.members_count} {t.teams.schoolMembersUnit}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 font-mono text-[11px] text-ink-muted tabular-nums">
                                            {school.stamps_count} {t.teams.schoolStampsUnit} · {school.total_points}{' '}
                                            {t.common.points}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Pillar Composition */}
                        <div className="rounded-xl border border-border-hairline bg-surface-bg p-5 lg:col-span-4">
                            <h3 className="font-display text-sm font-semibold text-brand-navy">
                                {t.teams.pillarBreakdownTitle}
                            </h3>
                            <div className="mt-4 space-y-3">
                                {(['technology', 'language', 'leadership'] as MissionCategory[]).map((cat) => {
                                    const count = team.category_breakdown[cat];
                                    const pct = totalBreakdown > 0 ? Math.round((count / totalBreakdown) * 100) : 0;
                                    const color =
                                        cat === 'technology'
                                            ? 'bg-brand-blue'
                                            : cat === 'language'
                                              ? 'bg-status-teal'
                                              : 'bg-accent-amber';
                                    return (
                                        <div key={cat}>
                                            <div className="flex justify-between text-xs font-semibold">
                                                <span className="text-brand-navy">{t.categories[cat]}</span>
                                                <span className="font-mono text-ink-muted tabular-nums">
                                                    {count} {t.common.stamps}
                                                </span>
                                            </div>
                                            <div
                                                role="progressbar"
                                                aria-label={t.categories[cat]}
                                                aria-valuenow={pct}
                                                aria-valuemin={0}
                                                aria-valuemax={100}
                                                className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
                                            >
                                                <div
                                                    data-progress-fill
                                                    data-progress-value={pct}
                                                    className={`h-full w-full origin-left rounded-full ${color}`}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Appreciation Highlight */}
                        <div className="flex flex-col justify-between rounded-xl bg-brand-navy-solid p-5 text-white lg:col-span-4">
                            <div>
                                <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] text-accent-amber uppercase">
                                    <HeartHandshake
                                        className="h-4 w-4 shrink-0"
                                        strokeWidth={1.6}
                                        aria-hidden="true"
                                    />
                                    {t.teams.appreciationHighlightTitle}
                                </p>
                                <div className="mt-4 flex items-baseline gap-2">
                                    <span className="font-mono text-3xl font-medium text-accent-amber tabular-nums">
                                        <CountUp value={team.appreciation_total ?? 0} />
                                    </span>
                                    <span className="text-xs text-flap-muted">
                                        {t.teams.appreciationTotalLabel}
                                    </span>
                                </div>

                                {team.top_appreciated_member ? (
                                    <div className="mt-4 rounded-lg border border-white/15 bg-white/5 p-3">
                                        <p className="text-[11px] text-flap-muted">
                                            {t.teams.topAppreciatedLabel}
                                        </p>
                                        <p className="mt-0.5 font-display text-sm font-semibold text-white">
                                            {team.top_appreciated_member.name}
                                        </p>
                                        <p className="mt-0.5 text-xs text-flap-muted">
                                            {team.top_appreciated_member.school_name} ·{' '}
                                            {team.top_appreciated_member.co_signs}{' '}
                                            {t.teams.topAppreciatedCoSigns}
                                        </p>
                                    </div>
                                ) : (
                                    <p className="mt-4 text-xs leading-5 text-flap-muted">
                                        {t.teams.noAppreciationHighlight}
                                    </p>
                                )}

                                {(team.appreciations ?? []).length > 0 && (
                                    <div className="mt-4 border-t border-white/15 pt-3">
                                        <p className="text-[11px] text-flap-muted">
                                            {t.teams.latestAppreciationLabel}
                                        </p>
                                        <p className="mt-1 text-xs font-medium text-white">
                                            {team.appreciations![0].sender_name} →{' '}
                                            {team.appreciations![0].recipient_name}
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-flap-muted">
                                            “{team.appreciations![0].message}”
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Individual Member Contributions */}
                <section
                    data-reveal="up"
                    data-reveal-delay="60"
                    className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-6"
                >
                    <h2 className="font-display text-base font-semibold text-brand-navy">
                        {t.teams.membersContribTitle}
                    </h2>

                    {/* Mobile stacked member rows (< md) — zero column collision on 390px */}
                    <ul className="mt-4 divide-y divide-border-hairline md:hidden">
                        {(team.members ?? []).map((member) => (
                            <li key={member.id} className="flex items-start justify-between gap-3 py-3.5">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="font-semibold text-brand-navy">{member.name}</span>
                                        {member.role === 'team_leader' && (
                                            <Badge variant="amber">{t.roles.team_leader}</Badge>
                                        )}
                                    </div>
                                    <p className="mt-0.5 text-xs text-ink-muted">
                                        {member.school_name} · {countryLabel(member.country_code, t.common.countryNames)}
                                    </p>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1 text-right">
                                    <span className="font-mono text-sm font-bold text-brand-blue tabular-nums">
                                        {member.total_points} {t.common.points}
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-brand-navy tabular-nums">
                                        <Award className="h-3.5 w-3.5 text-accent-amber-ink" aria-hidden="true" />
                                        {member.stamps_count} {t.common.stamps}
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ul>

                    {/* Desktop table (>= md) with crisp cell padding */}
                    <div className="mt-4 hidden overflow-x-auto md:block">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-border-hairline text-xs text-ink-muted">
                                    <th className="pr-3 pb-2.5 font-semibold">{t.auth.name}</th>
                                    <th className="px-3 pb-2.5 font-semibold">{t.auth.school}</th>
                                    <th className="px-3 pb-2.5 text-right font-semibold whitespace-nowrap">
                                        {t.common.stamps}
                                    </th>
                                    <th className="pl-3 pb-2.5 text-right font-semibold whitespace-nowrap">
                                        {t.common.points}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border-hairline">
                                {(team.members ?? []).map((member) => (
                                    <tr key={member.id}>
                                        <td className="py-3 pr-3 font-semibold text-brand-navy">
                                            {member.name}
                                            {member.role === 'team_leader' && (
                                                <Badge variant="amber" className="ml-2">
                                                    {t.roles.team_leader}
                                                </Badge>
                                            )}
                                        </td>
                                        <td className="px-3 py-3 text-xs text-ink-muted">
                                            {member.school_name} · {countryLabel(member.country_code, t.common.countryNames)}
                                        </td>
                                        <td className="px-3 py-3 text-right font-mono text-xs font-semibold whitespace-nowrap text-brand-navy tabular-nums">
                                            <span className="inline-flex items-center gap-1">
                                                <Award className="h-3.5 w-3.5 text-accent-amber-ink" aria-hidden="true" />
                                                {member.stamps_count}
                                            </span>
                                        </td>
                                        <td className="py-3 pl-3 text-right font-mono font-bold whitespace-nowrap text-brand-blue tabular-nums">
                                            {member.total_points}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Peer Appreciation / Co-Sign */}
                <section
                    data-reveal="up"
                    className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-6"
                >
                    <div>
                        <h2 className="font-display text-base font-semibold text-brand-navy">
                            {t.teams.appreciationTitle}
                        </h2>
                        <p className="mt-1 text-sm text-ink-muted">{t.teams.appreciationSubtitle}</p>
                    </div>

                    {(team.appreciations ?? []).length === 0 ? (
                        <p className="mt-4 text-sm text-ink-muted">{t.teams.appreciationEmpty}</p>
                    ) : (
                        <ul className="mt-4 divide-y divide-border-hairline">
                            {(team.appreciations ?? []).map((item, idx) => (
                                <li
                                    key={item.id}
                                    data-reveal="up"
                                    data-reveal-delay={Math.min(idx * 50, 200)}
                                    className="py-3"
                                >
                                    <p className="text-sm font-semibold text-brand-navy">
                                        {item.sender_name} → {item.recipient_name}
                                    </p>
                                    <p className="mt-1 text-sm leading-6 text-ink-muted">{item.message}</p>
                                </li>
                            ))}
                        </ul>
                    )}

                    {isMyTeam && (team.members ?? []).some((member) => member.id !== auth.user?.id) && (
                        <div className="mt-5 flex flex-wrap gap-2 border-t border-border-hairline pt-4">
                            {(team.members ?? [])
                                .filter((member) => member.id !== auth.user?.id)
                                .map((member) => {
                                    const alreadyAppreciated = appreciatedIds.includes(member.id);
                                    return (
                                        <Button
                                            key={member.id}
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={alreadyAppreciated}
                                            onClick={() => openAppreciation(member)}
                                        >
                                            <HeartHandshake className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                            {alreadyAppreciated ? t.teams.appreciatedBtn : t.teams.appreciateBtn} ·{' '}
                                            {member.name}
                                        </Button>
                                    );
                                })}
                        </div>
                    )}
                </section>
            </div>

            {/* Confirmation Modal for Switching or Leaving Team */}
            <Modal
                open={confirmAction !== null}
                onOpenChange={(open) => {
                    if (!open) setConfirmAction(null);
                }}
                title={confirmAction === 'leave' ? t.teams.leaveTeamTitle : t.teams.switchTeamTitle}
                description={confirmAction === 'leave' ? t.teams.leaveTeamDesc : t.teams.switchTeamDesc}
            >
                <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setConfirmAction(null)}>
                        {t.common.cancel}
                    </Button>
                    <Button
                        type="button"
                        variant={confirmAction === 'leave' ? 'navy' : 'primary'}
                        size="sm"
                        disabled={submitting}
                        onClick={confirmAction === 'leave' ? executeLeave : executeJoin}
                    >
                        {submitting ? t.common.processing : t.common.confirm}
                    </Button>
                </div>
            </Modal>

            <Modal
                open={appreciateTarget !== null}
                onOpenChange={(open) => {
                    if (!open) closeAppreciation();
                }}
                title={t.teams.appreciationModalTitle}
                description={
                    appreciateTarget ? `${t.teams.appreciationModalDescPrefix} ${appreciateTarget.name}` : undefined
                }
            >
                <form onSubmit={submitAppreciation} className="space-y-3">
                    <div>
                        <label
                            htmlFor="appreciation-message"
                            className="block text-sm font-semibold text-brand-navy"
                        >
                            {t.teams.appreciationMessageLabel}
                        </label>
                        <textarea
                            id="appreciation-message"
                            rows={3}
                            maxLength={240}
                            required
                            value={appreciationForm.data.message}
                            onChange={(e) => appreciationForm.setData('message', e.target.value)}
                            placeholder={t.teams.appreciationPlaceholder}
                            aria-invalid={Boolean(appreciationForm.errors.message)}
                            aria-describedby={appreciationForm.errors.message ? 'appreciation-message-error' : undefined}
                            className="mt-1.5 w-full rounded-lg border border-input bg-surface-card p-3 text-sm"
                        />
                        {appreciationForm.errors.message && (
                            <p id="appreciation-message-error" className="mt-1 text-xs font-medium text-status-danger">
                                {appreciationForm.errors.message}
                            </p>
                        )}
                        {appreciationForm.errors.recipient_id && (
                            <p className="mt-1 text-xs font-medium text-status-danger" role="alert">
                                {appreciationForm.errors.recipient_id}
                            </p>
                        )}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" size="sm" onClick={closeAppreciation}>
                            {t.common.cancel}
                        </Button>
                        <Button type="submit" variant="primary" size="sm" disabled={appreciationForm.processing}>
                            {appreciationForm.processing ? t.common.processing : t.teams.appreciationSubmit}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
