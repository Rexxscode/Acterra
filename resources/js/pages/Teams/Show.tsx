import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Award,
    Building2,
    Camera,
    Check,
    Copy,
    Crown,
    Globe2,
    HeartHandshake,
    Link2,
    LogOut,
    Pencil,
    RefreshCw,
    Share2,
    Sparkles,
    Trash2,
    TrendingUp,
    UserMinus,
    UserPlus,
    Users,
    X,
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
import type { MissionCategory, SharedProps, Team, TeamActivityEntry, TeamMemberSummary } from '@/types/models';

interface TeamShowProps {
    team: Team;
}

const TEAM_LOGO_ACCEPT = 'image/jpeg,image/png,image/webp';
const TEAM_LOGO_MAX_BYTES = 2 * 1024 * 1024;

export default function TeamShow({ team }: TeamShowProps) {
    const page = usePage<SharedProps>();
    const { auth } = page.props;
    const pageErrors = (page.props as { errors?: Record<string, string> }).errors ?? {};
    const { t, pick, locale } = useT();
    const isMyTeam = auth.user?.team_id === team.id;
    const isLeader = auth.user?.id === team.leader_id;
    const appreciatedIds = team.appreciated_recipient_ids ?? [];
    const shareUrl = team.share_url ?? `${typeof window !== 'undefined' ? window.location.origin : ''}/teams/${team.slug}`;
    const inviteUrl = team.invite_url ?? shareUrl;

    const queryString = page.url.includes('?') ? page.url.slice(page.url.indexOf('?') + 1) : '';
    const inviteParam = queryString ? new URLSearchParams(queryString).get('invite') : null;
    const inviteMatches = Boolean(inviteParam && team.invite_code && inviteParam === team.invite_code);
    const showInviteBanner = Boolean(inviteParam) && !isMyTeam;
    const myRequest = team.my_join_request ?? null;
    const joinRequests = team.join_requests ?? [];
    const actionError = pageErrors.team || pageErrors.invite_code || pageErrors.leader || pageErrors.message || null;

    const [confirmAction, setConfirmAction] = useState<'leave' | 'disband' | null>(null);
    const [kickTarget, setKickTarget] = useState<TeamMemberSummary | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [requestOpen, setRequestOpen] = useState(false);
    const [requestActionId, setRequestActionId] = useState<number | null>(null);
    const [appreciateTarget, setAppreciateTarget] = useState<TeamMemberSummary | null>(null);
    const requestForm = useForm<{ message: string }>({ message: '' });
    const appreciationForm = useForm({ recipient_id: 0, message: '' });
    const pageRef = useRef<HTMLDivElement>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [logoError, setLogoError] = useState<string | null>(null);
    const [logoBusy, setLogoBusy] = useState<'upload' | 'remove' | null>(null);
    const [copied, setCopied] = useState<'share' | 'invite' | null>(null);
    const [inviteBusy, setInviteBusy] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [transferOpen, setTransferOpen] = useState(false);
    const copyTimerRef = useRef<number | null>(null);

    const editForm = useForm({
        name: team.name,
        description_id: team.description_id,
        description_en: team.description_en,
    });
    const transferForm = useForm<{ user_id: string }>({ user_id: '' });

    useEffect(() => {
        return () => {
            if (copyTimerRef.current !== null) {
                window.clearTimeout(copyTimerRef.current);
            }
        };
    }, []);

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

    const flashCopied = (which: 'share' | 'invite') => {
        setCopied(which);
        if (copyTimerRef.current !== null) {
            window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => setCopied(null), 2000);
    };

    const copyToClipboard = async (value: string, which: 'share' | 'invite') => {
        try {
            await navigator.clipboard.writeText(value);
            flashCopied(which);
        } catch {
            const area = document.createElement('textarea');
            area.value = value;
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            try {
                document.execCommand('copy');
                flashCopied(which);
            } finally {
                document.body.removeChild(area);
            }
        }
    };

    const handleShare = async () => {
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
            try {
                await navigator.share({
                    title: team.name,
                    text: pick(team.description_id, team.description_en),
                    url: shareUrl,
                });
                return;
            } catch {
                return;
            }
        }
        await copyToClipboard(shareUrl, 'share');
    };

    const handleRegenerateInvite = () => {
        setInviteBusy(true);
        router.post(
            `/teams/${team.slug}/invite/regenerate`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setInviteBusy(false),
            },
        );
    };

    const openEdit = () => {
        editForm.setData({
            name: team.name,
            description_id: team.description_id,
            description_en: team.description_en,
        });
        editForm.clearErrors();
        setEditOpen(true);
    };

    const submitEdit = (e: FormEvent) => {
        e.preventDefault();
        editForm.patch(`/teams/${team.slug}`, {
            preserveScroll: true,
            onSuccess: () => setEditOpen(false),
        });
    };

    const openTransfer = () => {
        transferForm.setData('user_id', '');
        transferForm.clearErrors();
        setTransferOpen(true);
    };

    const submitTransfer = (e: FormEvent) => {
        e.preventDefault();
        transferForm.post(`/teams/${team.slug}/transfer-leader`, {
            preserveScroll: true,
            onSuccess: () => setTransferOpen(false),
        });
    };

    const activityText = (entry: TeamActivityEntry): string => {
        const actor = entry.actor_name ?? '-';
        const target = entry.target_name ?? '-';

        switch (entry.type) {
            case 'team.created':
                return t.teams.activityCreated.replace('{actor}', actor);
            case 'team.joined':
                return t.teams.activityJoined.replace('{actor}', actor);
            case 'team.left':
                return t.teams.activityLeft.replace('{actor}', actor);
            case 'team.leader_transferred':
                return t.teams.activityLeaderTransferred
                    .replace('{actor}', actor)
                    .replace('{target}', target);
            case 'team.cosigned':
                return t.teams.activityCosigned.replace('{actor}', actor).replace('{target}', target);
            case 'team.disbanded':
                return t.teams.activityDisbanded.replace('{actor}', actor);
            case 'team.kicked':
                return t.teams.activityKicked.replace('{actor}', actor);
            default:
                return t.teams.activityEmpty;
        }
    };

    const formatActivityTime = (iso: string | null): string => {
        if (!iso) return '';
        return new Date(iso).toLocaleString(locale === 'en' ? 'en-GB' : 'id-ID', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const transferCandidates = (team.members ?? []).filter((member) => member.id !== team.leader_id);

    const totalBreakdown =
        team.category_breakdown.technology + team.category_breakdown.language + team.category_breakdown.leadership;

    const submitInviteJoin = () => {
        if (!inviteParam) return;
        setSubmitting(true);
        router.post(
            `/teams/${team.slug}/join`,
            { invite_code: inviteParam },
            {
                preserveScroll: true,
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const openRequestModal = () => {
        requestForm.reset();
        requestForm.clearErrors();
        setRequestOpen(true);
    };

    const submitJoinRequest = (e: FormEvent) => {
        e.preventDefault();
        requestForm.post(`/teams/${team.slug}/join-requests`, {
            preserveScroll: true,
            onSuccess: () => {
                setRequestOpen(false);
                requestForm.reset();
            },
        });
    };

    const cancelJoinRequest = () => {
        setSubmitting(true);
        router.delete('/teams/join-requests', {
            preserveScroll: true,
            onFinish: () => setSubmitting(false),
        });
    };

    const reviewJoinRequest = (requestId: number, decision: 'approve' | 'decline') => {
        setRequestActionId(requestId);
        router.post(
            `/teams/${team.slug}/join-requests/${requestId}/${decision}`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setRequestActionId(null),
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

    const executeDisband = () => {
        setSubmitting(true);
        router.post(
            `/teams/${team.slug}/disband`,
            {},
            {
                onFinish: () => {
                    setSubmitting(false);
                    setConfirmAction(null);
                },
            },
        );
    };

    const executeKick = () => {
        if (!kickTarget) return;
        setSubmitting(true);
        router.delete(`/teams/${team.slug}/members/${kickTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setSubmitting(false);
                setKickTarget(null);
            },
        });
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

                {showInviteBanner && (
                    <section
                        data-reveal="up"
                        className="mt-2 flex flex-col justify-between gap-3 rounded-xl border border-accent-amber/40 bg-accent-amber/15 px-5 py-4 sm:flex-row sm:items-center"
                    >
                        <div className="flex items-start gap-3">
                            <Sparkles
                                className="mt-0.5 h-5 w-5 shrink-0 text-accent-amber-ink"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                            <div>
                                <p className="font-display text-sm font-medium text-brand-navy">
                                    {inviteMatches
                                        ? t.teams.inviteBannerTitle.replace('{team}', team.name)
                                        : t.teams.edgeInviteBannerTitle}
                                </p>
                                <p className="mt-0.5 text-xs text-ink-muted">
                                    {inviteMatches && team.invite_code
                                        ? t.teams.inviteBannerDesc.replace('{code}', team.invite_code)
                                        : t.teams.inviteBannerInvalid.replace('{code}', inviteParam ?? '')}
                                </p>
                            </div>
                        </div>
                        {inviteMatches && auth.user && (
                            <Button
                                type="button"
                                variant="amber"
                                size="sm"
                                disabled={submitting}
                                onClick={submitInviteJoin}
                            >
                                <UserPlus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                {t.teams.inviteBannerCta}
                            </Button>
                        )}
                        {inviteMatches && !auth.user && (
                            <Button asChild variant="amber" size="sm">
                                <Link href="/login">{t.teams.inviteBannerCta}</Link>
                            </Button>
                        )}
                    </section>
                )}

                {actionError && (
                    <p
                        role="alert"
                        className="mt-3 rounded-lg border border-status-danger/30 bg-status-danger/10 px-4 py-2.5 text-sm text-status-danger"
                    >
                        {actionError}
                    </p>
                )}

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
                                    {team.leader_name && (
                                        <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent-amber">
                                            <Crown className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                            {t.teams.leaderLabel.replace('{name}', team.leader_name)}
                                        </p>
                                    )}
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
                                            <Camera className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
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
                                                <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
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
                            {isLeader && (
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={openEdit}
                                        className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                                    >
                                        <Pencil className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        {t.teams.editTeamBtn}
                                    </Button>
                                    {transferCandidates.length > 0 && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={openTransfer}
                                            className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                                        >
                                            <Crown className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                            {t.teams.transferLeaderBtn}
                                        </Button>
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
                            <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                                {inviteParam && inviteMatches ? (
                                    <Button
                                        type="button"
                                        variant="amber"
                                        disabled={submitting}
                                        onClick={submitInviteJoin}
                                    >
                                        <UserPlus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        {submitting ? t.common.processing : t.teams.inviteJoinBtn}
                                    </Button>
                                ) : myRequest ? (
                                    <>
                                        <span className="text-xs font-medium text-accent-amber">
                                            {t.teams.requestPending}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={submitting}
                                            onClick={cancelJoinRequest}
                                            className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                                        >
                                            {t.teams.requestCancelBtn}
                                        </Button>
                                    </>
                                ) : auth.user.team_id ? (
                                    <p className="max-w-xs text-xs leading-5 text-flap-muted sm:text-right">
                                        {t.teams.requestInOtherTeam}
                                    </p>
                                ) : (
                                    <Button
                                        type="button"
                                        variant="amber"
                                        disabled={submitting}
                                        onClick={openRequestModal}
                                    >
                                        <UserPlus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        {t.teams.requestJoinBtn}
                                    </Button>
                                )}
                            </div>
                        )}
                        {auth.user && isMyTeam && isLeader && (
                            <Button
                                type="button"
                                variant="danger"
                                size="sm"
                                disabled={submitting}
                                onClick={() => setConfirmAction('disband')}
                            >
                                <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                {t.teams.disbandTeamBtn}
                            </Button>
                        )}
                        {auth.user && isMyTeam && !isLeader && (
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
                                <TrendingUp className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                +<CountUp value={team.points_last_7d} />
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

                {/* Share & Invite */}
                <section
                    data-reveal="up"
                    data-reveal-delay="20"
                    className="mt-6 grid gap-4 rounded-xl border border-border-hairline bg-surface-card p-6 md:grid-cols-2"
                >
                    <div>
                        <div className="flex items-center gap-2">
                            <Share2 className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                            <h2 className="font-display text-base font-medium text-brand-navy">
                                {t.teams.shareTeamBtn}
                            </h2>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-ink-muted">{shareUrl}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <Button type="button" variant="primary" size="sm" onClick={handleShare}>
                                <Share2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                {t.teams.shareTeamBtn}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(shareUrl, 'share')}
                            >
                                {copied === 'share' ? (
                                    <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                ) : (
                                    <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                )}
                                {copied === 'share' ? t.teams.copiedBtn : t.teams.copyLinkBtn}
                            </Button>
                        </div>
                    </div>

                    {team.invite_code && (
                        <div className="rounded-xl border border-border-hairline bg-surface-bg p-4">
                            <div className="flex items-center gap-2">
                                <Link2 className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                <h2 className="font-display text-base font-medium text-brand-navy">
                                    {t.teams.inviteTitle}
                                </h2>
                            </div>
                            <p className="mt-1 text-xs leading-5 text-ink-muted">{t.teams.inviteDesc}</p>
                            <div className="mt-3 flex items-center gap-2">
                                <span className="text-xs text-ink-muted">{t.teams.inviteCodeLabel}</span>
                                <code className="rounded-md bg-secondary px-2 py-1 font-mono text-sm font-semibold tracking-wider text-brand-navy">
                                    {team.invite_code}
                                </code>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => copyToClipboard(inviteUrl, 'invite')}
                                >
                                    {copied === 'invite' ? (
                                        <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                    ) : (
                                        <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                    )}
                                    {copied === 'invite' ? t.teams.copiedBtn : t.teams.copyInviteBtn}
                                </Button>
                                {isLeader && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        disabled={inviteBusy}
                                        onClick={handleRegenerateInvite}
                                    >
                                        <RefreshCw className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        {inviteBusy ? t.common.processing : t.teams.regenerateInviteBtn}
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </section>

                {/* Pending Join Requests (leader only) */}
                {isLeader && joinRequests.length > 0 && (
                    <section
                        data-reveal="up"
                        data-reveal-delay="30"
                        aria-labelledby="team-join-requests-heading"
                        className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-6"
                    >
                        <div className="flex flex-wrap items-center gap-2">
                            <UserPlus className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                            <h2
                                id="team-join-requests-heading"
                                className="font-display text-base font-medium text-brand-navy"
                            >
                                {t.teams.requestsTitle}
                            </h2>
                            <Badge variant="amber">{joinRequests.length}</Badge>
                        </div>
                        <p className="mt-1 text-sm text-ink-muted">{t.teams.requestsDesc}</p>

                        <ul className="mt-4 divide-y divide-border-hairline">
                            {joinRequests.map((req) => (
                                <li
                                    key={req.id}
                                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                                >
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-medium text-brand-navy">{req.user.name}</span>
                                            <span className="text-xs text-ink-muted">
                                                {req.user.school_name} ·{' '}
                                                {countryLabel(req.user.country_code, t.common.countryNames)}
                                            </span>
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                                            <span className="font-mono tabular-nums">
                                                {req.user.total_points} {t.common.points}
                                            </span>
                                            <span className="font-mono tabular-nums">
                                                {req.user.stamps_count} {t.common.stamps}
                                            </span>
                                        </div>
                                        {req.message && (
                                            <p className="mt-2 rounded-lg bg-surface-bg px-3 py-2 text-sm leading-5 text-ink-body">
                                                {req.message}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="primary"
                                            size="sm"
                                            disabled={requestActionId !== null}
                                            onClick={() => reviewJoinRequest(req.id, 'approve')}
                                        >
                                            <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                            {t.teams.requestAcceptBtn}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={requestActionId !== null}
                                            onClick={() => reviewJoinRequest(req.id, 'decline')}
                                        >
                                            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                            {t.teams.requestDeclineBtn}
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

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
                            className="font-display text-lg font-medium text-brand-navy"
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
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                />
                                <h3 className="font-display text-sm font-medium text-brand-navy">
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
                                            strokeWidth={1.5}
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
                                                <p className="truncate text-xs font-medium text-brand-navy">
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
                            <h3 className="font-display text-sm font-medium text-brand-navy">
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
                                            <div className="flex justify-between text-xs font-medium">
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
                                <p className="inline-flex items-center gap-2 text-xs font-medium text-accent-amber">
                                    <HeartHandshake
                                        className="h-4 w-4 shrink-0"
                                        strokeWidth={1.5}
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
                                        <p className="mt-0.5 font-display text-sm font-medium text-white">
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
                    <h2 className="font-display text-base font-medium text-brand-navy">
                        {t.teams.membersContribTitle}
                    </h2>

                    {/* Mobile stacked member rows (< md): zero column collision on 390px */}
                    <ul className="mt-4 divide-y divide-border-hairline md:hidden">
                        {(team.members ?? []).map((member) => (
                            <li key={member.id} className="flex items-start justify-between gap-3 py-3.5">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="font-medium text-brand-navy">{member.name}</span>
                                        {member.id === team.leader_id && (
                                            <Badge variant="amber">{t.roles.team_leader}</Badge>
                                        )}
                                        {isLeader && member.id !== team.leader_id && (
                                            <button
                                                type="button"
                                                onClick={() => setKickTarget(member)}
                                                aria-label={`${t.teams.kickMemberBtn}: ${member.name}`}
                                                title={t.teams.kickMemberBtn}
                                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                <UserMinus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                            </button>
                                        )}
                                    </div>
                                    <p className="mt-0.5 text-xs text-ink-muted">
                                        {member.school_name} · {countryLabel(member.country_code, t.common.countryNames)}
                                    </p>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1 text-right">
                                    <span className="font-mono text-sm font-medium text-brand-blue tabular-nums">
                                        {member.total_points} {t.common.points}
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-brand-navy tabular-nums">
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
                                    <th className="pr-3 pb-2.5 font-medium">{t.auth.name}</th>
                                    <th className="px-3 pb-2.5 font-medium">{t.auth.school}</th>
                                    <th className="px-3 pb-2.5 text-right font-medium whitespace-nowrap">
                                        {t.common.stamps}
                                    </th>
                                    <th className="pl-3 pb-2.5 text-right font-medium whitespace-nowrap">
                                        {t.common.points}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border-hairline">
                                {(team.members ?? []).map((member) => (
                                    <tr key={member.id}>
                                        <td className="py-3 pr-3 font-medium text-brand-navy">
                                            <span className="inline-flex items-center gap-1.5">
                                                {member.name}
                                                {member.id === team.leader_id && (
                                                    <Badge variant="amber">{t.roles.team_leader}</Badge>
                                                )}
                                                {isLeader && member.id !== team.leader_id && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setKickTarget(member)}
                                                        aria-label={`${t.teams.kickMemberBtn}: ${member.name}`}
                                                        title={t.teams.kickMemberBtn}
                                                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                    >
                                                        <UserMinus
                                                            className="h-4 w-4"
                                                            strokeWidth={1.5}
                                                            aria-hidden="true"
                                                        />
                                                    </button>
                                                )}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 text-xs text-ink-muted">
                                            {member.school_name} · {countryLabel(member.country_code, t.common.countryNames)}
                                        </td>
                                        <td className="px-3 py-3 text-right font-mono text-xs font-medium whitespace-nowrap text-brand-navy tabular-nums">
                                            <span className="inline-flex items-center gap-1">
                                                <Award className="h-3.5 w-3.5 text-accent-amber-ink" aria-hidden="true" />
                                                {member.stamps_count}
                                            </span>
                                        </td>
                                        <td className="py-3 pl-3 text-right font-mono font-medium whitespace-nowrap text-brand-blue tabular-nums">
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
                        <h2 className="font-display text-base font-medium text-brand-navy">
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
                                    <p className="text-sm font-medium text-brand-navy">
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

                {/* Team Activity Feed */}
                <section
                    data-reveal="up"
                    className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-6"
                >
                    <h2 className="font-display text-base font-medium text-brand-navy">
                        {t.teams.activityTitle}
                    </h2>

                    {(team.activity_feed ?? []).length === 0 ? (
                        <p className="mt-3 text-sm text-ink-muted">{t.teams.activityEmpty}</p>
                    ) : (
                        <ul className="mt-4 divide-y divide-border-hairline">
                            {(team.activity_feed ?? []).map((entry, idx) => (
                                <li
                                    key={entry.id}
                                    data-reveal="up"
                                    data-reveal-delay={Math.min(idx * 40, 200)}
                                    className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                                >
                                    <span className="text-sm text-brand-navy">{activityText(entry)}</span>
                                    <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                                        {formatActivityTime(entry.created_at)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            {/* Edit Team Modal */}
            <Modal
                open={editOpen}
                onOpenChange={setEditOpen}
                title={t.teams.editTeamModalTitle}
            >
                <form onSubmit={submitEdit} className="space-y-4">
                    <div>
                        <label htmlFor="edit-team-name" className="block text-sm font-medium text-brand-navy">
                            {t.teams.teamNameLabel}
                        </label>
                        <input
                            id="edit-team-name"
                            type="text"
                            required
                            maxLength={80}
                            value={editForm.data.name}
                            onChange={(e) => editForm.setData('name', e.target.value)}
                            aria-invalid={Boolean(editForm.errors.name)}
                            aria-describedby={editForm.errors.name ? 'edit-team-name-error' : undefined}
                            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                        />
                        {editForm.errors.name && (
                            <p id="edit-team-name-error" role="alert" className="mt-1 text-xs text-destructive">
                                {editForm.errors.name}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="edit-team-desc-id" className="block text-sm font-medium text-brand-navy">
                            {t.teams.teamDescIdLabel}
                        </label>
                        <textarea
                            id="edit-team-desc-id"
                            rows={3}
                            required
                            maxLength={280}
                            value={editForm.data.description_id}
                            onChange={(e) => editForm.setData('description_id', e.target.value)}
                            aria-invalid={Boolean(editForm.errors.description_id)}
                            aria-describedby={editForm.errors.description_id ? 'edit-team-desc-id-error' : undefined}
                            className="mt-1.5 w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                        />
                        {editForm.errors.description_id && (
                            <p id="edit-team-desc-id-error" role="alert" className="mt-1 text-xs text-destructive">
                                {editForm.errors.description_id}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="edit-team-desc-en" className="block text-sm font-medium text-brand-navy">
                            {t.teams.teamDescEnLabel}
                        </label>
                        <textarea
                            id="edit-team-desc-en"
                            rows={3}
                            required
                            maxLength={280}
                            value={editForm.data.description_en}
                            onChange={(e) => editForm.setData('description_en', e.target.value)}
                            aria-invalid={Boolean(editForm.errors.description_en)}
                            aria-describedby={editForm.errors.description_en ? 'edit-team-desc-en-error' : undefined}
                            className="mt-1.5 w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                        />
                        {editForm.errors.description_en && (
                            <p id="edit-team-desc-en-error" role="alert" className="mt-1 text-xs text-destructive">
                                {editForm.errors.description_en}
                            </p>
                        )}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setEditOpen(false)}>
                            {t.common.cancel}
                        </Button>
                        <Button type="submit" variant="primary" size="sm" disabled={editForm.processing}>
                            {editForm.processing ? t.common.processing : t.common.save}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Transfer Leader Modal */}
            <Modal
                open={transferOpen}
                onOpenChange={setTransferOpen}
                title={t.teams.transferLeaderTitle}
                description={t.teams.transferLeaderDesc}
            >
                <form onSubmit={submitTransfer} className="space-y-4">
                    <div>
                        <label htmlFor="transfer-leader-select" className="block text-sm font-medium text-brand-navy">
                            {t.teams.transferLeaderSelectLabel}
                        </label>
                        <select
                            id="transfer-leader-select"
                            required
                            value={transferForm.data.user_id}
                            onChange={(e) => transferForm.setData('user_id', e.target.value)}
                            aria-invalid={Boolean(transferForm.errors.user_id)}
                            aria-describedby={transferForm.errors.user_id ? 'transfer-leader-error' : undefined}
                            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                        >
                            <option value="">—</option>
                            {transferCandidates.map((member) => (
                                <option key={member.id} value={String(member.id)}>
                                    {member.name}
                                </option>
                            ))}
                        </select>
                        {transferForm.errors.user_id && (
                            <p id="transfer-leader-error" role="alert" className="mt-1 text-xs text-destructive">
                                {transferForm.errors.user_id}
                            </p>
                        )}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setTransferOpen(false)}>
                            {t.common.cancel}
                        </Button>
                        <Button type="submit" variant="primary" size="sm" disabled={transferForm.processing}>
                            {transferForm.processing ? t.common.processing : t.teams.transferLeaderSubmit}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Request to Join Modal */}
            <Modal
                open={requestOpen}
                onOpenChange={setRequestOpen}
                title={t.teams.requestModalTitle}
                description={t.teams.requestModalDesc}
            >
                <form onSubmit={submitJoinRequest} className="space-y-4">
                    <div>
                        <label
                            htmlFor="join-request-message"
                            className="block text-sm font-medium text-brand-navy"
                        >
                            {t.teams.requestMessageLabel}
                        </label>
                        <textarea
                            id="join-request-message"
                            rows={3}
                            maxLength={200}
                            value={requestForm.data.message}
                            onChange={(e) => requestForm.setData('message', e.target.value)}
                            placeholder={t.teams.requestMessagePlaceholder}
                            aria-invalid={Boolean(requestForm.errors.message)}
                            aria-describedby={requestForm.errors.message ? 'join-request-message-error' : undefined}
                            className="mt-1.5 w-full rounded-lg border border-input bg-surface-card p-3 text-sm"
                        />
                        {(requestForm.errors.message || pageErrors.message) && (
                            <p
                                id="join-request-message-error"
                                role="alert"
                                className="mt-1 text-xs text-destructive"
                            >
                                {requestForm.errors.message || pageErrors.message}
                            </p>
                        )}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setRequestOpen(false)}>
                            {t.common.cancel}
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            size="sm"
                            disabled={requestForm.processing}
                        >
                            {requestForm.processing ? t.common.processing : t.teams.requestSubmit}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Leave / Disband Confirmation Modal */}
            <Modal
                open={confirmAction !== null}
                onOpenChange={(open) => {
                    if (!open) setConfirmAction(null);
                }}
                title={confirmAction === 'disband' ? t.teams.disbandTeamTitle : t.teams.leaveTeamTitle}
                description={confirmAction === 'disband' ? t.teams.disbandTeamDesc : t.teams.leaveTeamDesc}
            >
                <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setConfirmAction(null)}>
                        {t.common.cancel}
                    </Button>
                    <Button
                        type="button"
                        variant={confirmAction === 'disband' ? 'danger' : 'navy'}
                        size="sm"
                        disabled={submitting}
                        onClick={confirmAction === 'disband' ? executeDisband : executeLeave}
                    >
                        {submitting
                            ? t.common.processing
                            : confirmAction === 'disband'
                              ? t.teams.disbandConfirmBtn
                              : t.common.confirm}
                    </Button>
                </div>
            </Modal>

            {/* Kick Member Confirmation Modal */}
            <Modal
                open={kickTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setKickTarget(null);
                }}
                title={t.teams.kickMemberTitle}
                description={t.teams.kickMemberDesc}
            >
                {kickTarget && (
                    <div className="space-y-4">
                        <p className="text-sm font-medium text-brand-navy">{kickTarget.name}</p>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setKickTarget(null)}
                            >
                                {t.common.cancel}
                            </Button>
                            <Button
                                type="button"
                                variant="danger"
                                size="sm"
                                disabled={submitting}
                                onClick={executeKick}
                            >
                                {submitting ? t.common.processing : t.teams.kickConfirmBtn}
                            </Button>
                        </div>
                    </div>
                )}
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
                            className="block text-sm font-medium text-brand-navy"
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
