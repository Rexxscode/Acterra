import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Globe2, Info, Plus, Search, TrendingUp, Trophy, Users, X } from 'lucide-react';
import { type ChangeEvent, type FormEvent, useRef, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { countryLabel } from '@/components/ui/CategoryBadge';
import { Modal } from '@/components/ui/Modal';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { startAuthFlight } from '@/lib/authFlightTransition';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import type { SharedProps, Team } from '@/types/models';

interface TeamsIndexProps {
    teams: Team[];
}

const TEAM_LOGO_ACCEPT = 'image/jpeg,image/png,image/webp';
const TEAM_LOGO_MAX_BYTES = 2 * 1024 * 1024;

export default function TeamsIndex({ teams }: TeamsIndexProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, pick } = useT();

    const [activeTab, setActiveTab] = useState<'points' | 'growth'>('points');
    const [createOpen, setCreateOpen] = useState(false);
    const [pendingSwitchTeam, setPendingSwitchTeam] = useState<Team | null>(null);
    const [joiningSlug, setJoiningSlug] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [countryFilter, setCountryFilter] = useState('');
    const [logoError, setLogoError] = useState<string | null>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const panel = panelRef.current;
            if (!panel || prefersReducedMotion()) return;

            const tiles = gsap.utils.toArray<HTMLElement>('[data-flap-tile]', panel);
            if (tiles.length === 0) return;

            gsap.set(tiles, { transformPerspective: 360, transformOrigin: 'center top' });
            const tl = gsap.timeline();
            tiles.forEach((tile, idx) => {
                tl.to(
                    tile,
                    {
                        keyframes: [
                            { rotationX: -44, opacity: 0.84, duration: 0.1, ease: 'power1.in' },
                            { rotationX: 0, opacity: 1, duration: 0.18, ease: 'power3.out' },
                        ],
                    },
                    Math.min(idx, 18) * 0.035,
                );
            });
        },
        { dependencies: [activeTab], scope: panelRef, revertOnUpdate: true },
    );

    const form = useForm<{
        name: string;
        description_id: string;
        description_en: string;
        logo: File | null;
    }>({
        name: '',
        description_id: '',
        description_en: '',
        logo: null,
    });

    const allCountries = Array.from(new Set(teams.flatMap((team) => team.country_codes))).sort();
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredTeams = teams.filter((team) => {
        if (countryFilter && !team.country_codes.includes(countryFilter)) {
            return false;
        }
        if (!normalizedQuery) {
            return true;
        }
        const haystack = [
            team.name,
            ...team.schools,
            ...team.country_codes.map((code) => countryLabel(code, t.common.countryNames)),
        ]
            .join(' ')
            .toLowerCase();

        return haystack.includes(normalizedQuery);
    });

    const sortedTeams = [...filteredTeams].sort((a, b) =>
        activeTab === 'growth' ? b.points_last_7d - a.points_last_7d : b.total_points - a.total_points,
    );
    const hasActiveFilter = normalizedQuery !== '' || countryFilter !== '';

    const executeJoin = (team: Team) => {
        setJoiningSlug(team.slug);
        router.post(
            `/teams/${team.slug}/join`,
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setJoiningSlug(null);
                    setPendingSwitchTeam(null);
                },
            },
        );
    };

    const handleJoinClick = (team: Team) => {
        if (auth.user?.team_id && auth.user.team_id !== team.id) {
            setPendingSwitchTeam(team);
            return;
        }
        executeJoin(team);
    };

    const handleCreateTeam = (e: FormEvent) => {
        e.preventDefault();
        form.post('/teams', {
            forceFormData: true,
            onSuccess: () => {
                setCreateOpen(false);
                setLogoError(null);
                form.reset();
            },
        });
    };

    const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;

        if (!file) {
            setLogoError(null);
            form.setData('logo', null);
            return;
        }

        if (!TEAM_LOGO_ACCEPT.split(',').includes(file.type) || file.size > TEAM_LOGO_MAX_BYTES) {
            e.target.value = '';
            setLogoError(t.teams.logoInvalid);
            form.setData('logo', null);
            return;
        }

        setLogoError(null);
        form.setData('logo', file);
    };

    const openCreateModal = () => {
        setLogoError(null);
        form.clearErrors();
        setCreateOpen(true);
    };

    return (
        <AppLayout>
            <Head title={t.teams.title} />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
                <header data-reveal="up" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="font-display text-3xl font-medium tracking-[-0.015em] text-brand-navy">
                            {t.teams.title}
                        </h1>
                        <p className="mt-2 text-sm text-ink-muted">{t.teams.subtitle}</p>
                    </div>
                    {auth.user ? (
                        <Button type="button" variant="primary" size="sm" onClick={openCreateModal}>
                            <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                            {t.teams.createTeamBtn}
                        </Button>
                    ) : (
                        <Button asChild variant="outline" size="sm">
                            <Link href="/login" onClick={(event) => startAuthFlight('/login', 'to-login', event)}>
                                {t.nav.login}
                            </Link>
                        </Button>
                    )}
                </header>

                {/* Split-Flap Departure-Style Leaderboard Board */}
                <section
                    data-reveal="up"
                    data-reveal-delay="60"
                    aria-label={t.teams.boardLabel}
                    className="mt-6 overflow-hidden rounded-xl border border-brand-navy-solid bg-flap-bg text-flap-text"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                        <div className="flex gap-2" role="tablist" aria-label={t.teams.tabsLabel}>
                            <button
                                id="teams-tab-points"
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'points'}
                                aria-controls="teams-leaderboard-panel"
                                onClick={() => setActiveTab('points')}
                                className={cn(
                                    'inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 md:min-h-9 cursor-pointer',
                                    activeTab === 'points'
                                        ? 'bg-accent-amber text-brand-navy-solid'
                                        : 'bg-white/10 text-flap-muted hover:bg-white/15 hover:text-white',
                                )}
                            >
                                <Trophy className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                                {t.teams.tabTopPoints}
                            </button>
                            <button
                                id="teams-tab-growth"
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'growth'}
                                aria-controls="teams-leaderboard-panel"
                                onClick={() => setActiveTab('growth')}
                                className={cn(
                                    'inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 md:min-h-9 cursor-pointer',
                                    activeTab === 'growth'
                                        ? 'bg-accent-amber text-brand-navy-solid'
                                        : 'bg-white/10 text-flap-muted hover:bg-white/15 hover:text-white',
                                )}
                            >
                                <TrendingUp className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                                <span className="sm:hidden">{t.teams.tabFastestShort}</span>
                                <span className="hidden sm:inline">{t.teams.tabFastestGrowing}</span>
                            </button>
                        </div>

                        <span className="text-xs font-medium text-status-live">
                            <span className="font-mono tabular-nums">{sortedTeams.length}</span> {t.teams.squadsActive}
                        </span>
                    </div>

                    <div className="flex flex-col gap-2 border-b border-white/10 px-5 py-3 sm:flex-row sm:items-center">
                        <div className="relative flex-1">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-flap-muted"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                            <input
                                id="teams-search"
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={t.teams.searchPlaceholder}
                                aria-label={t.teams.searchPlaceholder}
                                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-white/10 py-2 pr-3 pl-9 text-sm text-white placeholder:text-flap-muted focus:border-accent-amber focus:outline-none md:min-h-9"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <label htmlFor="teams-country-filter" className="sr-only">
                                {t.teams.searchFilterLabel}
                            </label>
                            <select
                                id="teams-country-filter"
                                value={countryFilter}
                                onChange={(e) => setCountryFilter(e.target.value)}
                                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white focus:border-accent-amber focus:outline-none sm:w-auto md:min-h-9"
                            >
                                <option value="" className="text-brand-navy">
                                    {t.teams.filterAllCountries}
                                </option>
                                {allCountries.map((code) => (
                                    <option key={code} value={code} className="text-brand-navy">
                                        {countryLabel(code, t.common.countryNames)}
                                    </option>
                                ))}
                            </select>
                            {hasActiveFilter && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setCountryFilter('');
                                    }}
                                    aria-label={t.common.cancel}
                                    className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/10 text-flap-muted transition-colors hover:bg-white/15 hover:text-white md:min-h-9 md:min-w-9"
                                >
                                    <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div
                        ref={panelRef}
                        id="teams-leaderboard-panel"
                        role="tabpanel"
                        aria-labelledby={activeTab === 'points' ? 'teams-tab-points' : 'teams-tab-growth'}
                    >
                        {sortedTeams.length === 0 ? (
                            <p className="px-5 py-8 text-center text-sm text-flap-muted">
                                {t.teams.boardFilterEmpty}
                            </p>
                        ) : (
                        <ol className="divide-y divide-white/10">
                            {sortedTeams.map((team, index) => {
                                const isMyTeam = auth.user?.team_id === team.id;
                                const rank = String(index + 1);
                                const isBusy = joiningSlug === team.slug;

                                return (
                                    <li
                                        key={team.id}
                                        data-reveal="up"
                                        data-reveal-delay={Math.min(index * 50, 200)}
                                        className={cn(
                                            'flex flex-col justify-between gap-4 px-5 py-4 transition-colors duration-150 sm:flex-row sm:items-center',
                                            isMyTeam ? 'bg-brand-blue/25' : 'hover:bg-white/5',
                                        )}
                                    >
                                        <div className="flex items-start gap-4">
                                            <span
                                                data-flap-tile
                                                className="flap-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-flap-tile font-mono text-base font-medium text-accent-amber tabular-nums"
                                            >
                                                {rank}
                                            </span>
                                            <TeamLogo
                                                name={team.name}
                                                src={team.logo_url}
                                                size="sm"
                                                className="border-white/15"
                                                fallbackClassName="border-white/15 bg-white/10 text-accent-amber"
                                            />
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Link
                                                        href={`/teams/${team.slug}`}
                                                        className="font-display text-base font-medium text-white hover:text-accent-amber"
                                                    >
                                                        {team.name}
                                                    </Link>
                                                    {isMyTeam && <Badge variant="gold">{t.teams.currentTeamBadge}</Badge>}
                                                    <span className="font-mono text-xs text-flap-muted">
                                                        {team.country_codes.map((code) => countryLabel(code, t.common.countryNames)).join(' · ')}
                                                    </span>
                                                </div>
                                                <p className="mt-1 line-clamp-2 text-xs leading-5 text-flap-muted">
                                                    {pick(team.description_id, team.description_en)}
                                                </p>
                                                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-flap-muted">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Users className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                                        <span className="font-mono tabular-nums">{team.members_count}</span>{' '}
                                                        {t.teams.membersLabel}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Globe2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                                        <span className="font-mono tabular-nums">{team.schools.length}</span>{' '}
                                                        {t.teams.schoolsLabel}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    data-flap-tile
                                                    className="flap-tile rounded-md bg-flap-tile px-3 py-2 text-right"
                                                >
                                                    <div className="font-mono text-base font-medium text-white tabular-nums">
                                                        {team.total_points}
                                                    </div>
                                                    <div className="text-xs text-flap-muted">{t.common.points}</div>
                                                </div>
                                                <div
                                                    data-flap-tile
                                                    className="rounded-md bg-status-success-fill/20 px-3 py-2 text-right"
                                                >
                                                    <div className="font-mono text-sm font-medium text-status-live tabular-nums">
                                                        +{team.points_last_7d}
                                                    </div>
                                                    <div className="text-xs text-flap-text">{t.teams.growth7d}</div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {auth.user && !isMyTeam && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="amber"
                                                        disabled={joiningSlug !== null}
                                                        onClick={() => handleJoinClick(team)}
                                                    >
                                                        {isBusy ? t.common.processing : t.teams.joinTeamBtn}
                                                    </Button>
                                                )}
                                                {isMyTeam && (
                                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-status-live">
                                                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                                    </span>
                                                )}
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={`/teams/${team.slug}`} tabIndex={-1} aria-hidden="false">
                                                        {t.teams.viewSquad}
                                                        <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ol>
                        )}
                    </div>
                </section>
            </div>

            {/* Confirm Team Switch Modal */}
            <Modal
                open={Boolean(pendingSwitchTeam)}
                onOpenChange={(open) => {
                    if (!open) setPendingSwitchTeam(null);
                }}
                title={t.teams.switchTeamTitle}
                description={t.teams.switchTeamDesc}
            >
                {pendingSwitchTeam && (
                    <div className="space-y-4">
                        <p className="text-sm font-medium text-brand-navy">{pendingSwitchTeam.name}</p>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setPendingSwitchTeam(null)}
                            >
                                {t.common.cancel}
                            </Button>
                            <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                disabled={joiningSlug !== null}
                                onClick={() => executeJoin(pendingSwitchTeam)}
                            >
                                {joiningSlug ? t.common.processing : t.common.confirm}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Create Team Modal */}
            <Modal open={createOpen} onOpenChange={setCreateOpen} title={t.teams.createModalTitle}>
                <form onSubmit={handleCreateTeam} className="space-y-4">
                    <div className="flex items-start gap-2.5 rounded-lg border border-info-border bg-info-soft px-3 py-2.5 text-xs leading-5 text-brand-navy">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" strokeWidth={1.5} aria-hidden="true" />
                        <p>{t.teams.createLeaderInfo}</p>
                    </div>

                    <div>
                        <label htmlFor="team_name" className="block text-sm font-medium text-brand-navy">
                            {t.teams.teamNameLabel}
                        </label>
                        <input
                            id="team_name"
                            type="text"
                            required
                            minLength={3}
                            aria-invalid={Boolean(form.errors.name)}
                            aria-describedby={form.errors.name ? 'team-name-error' : undefined}
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2 text-sm"
                        />
                        {form.errors.name && (
                            <p id="team-name-error" role="alert" className="mt-1 text-xs text-destructive">
                                {form.errors.name}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="desc_id" className="block text-sm font-medium text-brand-navy">
                            {t.teams.teamDescIdLabel}
                        </label>
                        <textarea
                            id="desc_id"
                            rows={2}
                            required
                            minLength={10}
                            aria-invalid={Boolean(form.errors.description_id)}
                            aria-describedby={form.errors.description_id ? 'team-desc-id-error' : undefined}
                            value={form.data.description_id}
                            onChange={(e) => form.setData('description_id', e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-input bg-surface-card p-3 text-sm"
                        />
                        {form.errors.description_id && (
                            <p id="team-desc-id-error" role="alert" className="mt-1 text-xs text-destructive">
                                {form.errors.description_id}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="desc_en" className="block text-sm font-medium text-brand-navy">
                            {t.teams.teamDescEnLabel}
                        </label>
                        <textarea
                            id="desc_en"
                            rows={2}
                            required
                            minLength={10}
                            aria-invalid={Boolean(form.errors.description_en)}
                            aria-describedby={form.errors.description_en ? 'team-desc-en-error' : undefined}
                            value={form.data.description_en}
                            onChange={(e) => form.setData('description_en', e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-input bg-surface-card p-3 text-sm"
                        />
                        {form.errors.description_en && (
                            <p id="team-desc-en-error" role="alert" className="mt-1 text-xs text-destructive">
                                {form.errors.description_en}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="team_logo" className="block text-sm font-medium text-brand-navy">
                            {t.teams.createLogoLabel}
                        </label>
                        <input
                            id="team_logo"
                            type="file"
                            accept={TEAM_LOGO_ACCEPT}
                            aria-invalid={Boolean(logoError || form.errors.logo)}
                            aria-describedby={logoError || form.errors.logo ? 'team-logo-error' : 'team-logo-hint'}
                            onChange={handleLogoChange}
                            className="mt-1.5 block min-h-[44px] w-full cursor-pointer rounded-lg border border-input bg-surface-card px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-brand-navy"
                        />
                        <p id="team-logo-hint" className="mt-1 text-xs text-ink-muted">
                            {form.data.logo ? form.data.logo.name : t.teams.createLogoHint}
                        </p>
                        {(logoError || form.errors.logo) && (
                            <p id="team-logo-error" role="alert" className="mt-1 text-xs text-destructive">
                                {logoError || form.errors.logo}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
                            {t.common.cancel}
                        </Button>
                        <Button type="submit" variant="primary" size="sm" disabled={form.processing}>
                            {form.processing ? t.common.loading : t.common.save}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
