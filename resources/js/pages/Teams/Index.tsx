import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Globe2, Plus, TrendingUp, Trophy, Users } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { SharedProps, Team } from '@/types/models';

interface TeamsIndexProps {
    teams: Team[];
}

export default function TeamsIndex({ teams }: TeamsIndexProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, pick } = useT();

    const [activeTab, setActiveTab] = useState<'points' | 'growth'>('points');
    const [createOpen, setCreateOpen] = useState(false);

    const form = useForm({
        name: '',
        description_id: '',
        description_en: '',
    });

    const sortedTeams = [...teams].sort((a, b) =>
        activeTab === 'growth' ? b.points_last_7d - a.points_last_7d : b.total_points - a.total_points,
    );

    const handleCreateTeam = (e: FormEvent) => {
        e.preventDefault();
        form.post('/teams', {
            onSuccess: () => {
                setCreateOpen(false);
                form.reset();
            },
        });
    };

    return (
        <AppLayout>
            <Head title={t.teams.title} />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="font-display text-3xl font-extrabold text-brand-navy">{t.teams.title}</h1>
                        <p className="mt-1.5 text-sm text-ink-muted">{t.teams.subtitle}</p>
                    </div>
                    {auth.user ? (
                        <Button type="button" variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            {t.teams.createTeamBtn}
                        </Button>
                    ) : (
                        <Button asChild variant="outline" size="sm">
                            <Link href="/login">{t.nav.login}</Link>
                        </Button>
                    )}
                </header>

                {/* Split-Flap Departure-Style Leaderboard Board */}
                <section
                    aria-label="Cross-school squad leaderboard"
                    className="mt-6 overflow-hidden rounded-xl border border-brand-navy bg-flap-bg text-flap-text"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                        <div className="flex gap-2" role="tablist" aria-label="Leaderboard ranking mode">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'points'}
                                onClick={() => setActiveTab('points')}
                                className={cn(
                                    'inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap transition-colors md:min-h-[38px] md:px-3.5 cursor-pointer',
                                    activeTab === 'points'
                                        ? 'bg-accent-amber text-brand-navy'
                                        : 'bg-white/10 text-flap-muted hover:bg-white/15 hover:text-white',
                                )}
                            >
                                <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                                {t.teams.tabTopPoints}
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'growth'}
                                onClick={() => setActiveTab('growth')}
                                className={cn(
                                    'inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap transition-colors md:min-h-[38px] md:px-3.5 cursor-pointer',
                                    activeTab === 'growth'
                                        ? 'bg-accent-amber text-brand-navy'
                                        : 'bg-white/10 text-flap-muted hover:bg-white/15 hover:text-white',
                                )}
                            >
                                <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span className="sm:hidden">{t.teams.tabFastestShort}</span>
                                <span className="hidden sm:inline">{t.teams.tabFastestGrowing}</span>
                            </button>
                        </div>

                        <span className="font-mono text-[11px] font-semibold text-emerald-400">
                            {teams.length} {t.teams.squadsActive}
                        </span>
                    </div>

                    <ol className="divide-y divide-white/10">
                        {sortedTeams.map((team, index) => {
                            const isMyTeam = auth.user?.team_id === team.id;
                            const rank = String(index + 1).padStart(2, '0');

                            return (
                                <li
                                    key={team.id}
                                    className={cn(
                                        'flex flex-col justify-between gap-4 px-5 py-4 transition-colors sm:flex-row sm:items-center',
                                        isMyTeam ? 'bg-brand-blue/25' : 'hover:bg-white/5',
                                    )}
                                >
                                    <div className="flex items-start gap-4">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-flap-tile font-mono text-base font-bold text-accent-amber tabular-nums">
                                            {rank}
                                        </span>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Link
                                                    href={`/teams/${team.slug}`}
                                                    className="font-display text-base font-bold text-white hover:text-accent-amber"
                                                >
                                                    {team.name}
                                                </Link>
                                                {isMyTeam && <Badge variant="gold">{t.teams.currentTeamBadge}</Badge>}
                                                <span className="font-mono text-[11px] text-slate-300">
                                                    {team.country_codes.join(' · ')}
                                                </span>
                                            </div>
                                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-flap-muted">
                                                {pick(team.description_id, team.description_en)}
                                            </p>
                                            <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                                                <span className="inline-flex items-center gap-1">
                                                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                                                    <span className="font-mono tabular-nums">{team.members_count}</span>{' '}
                                                    {t.teams.membersLabel}
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                    <span className="font-mono tabular-nums">{team.schools.length}</span>{' '}
                                                    {t.teams.schoolsLabel}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded bg-flap-tile px-3 py-1.5 text-right">
                                                <div className="font-mono text-base font-bold text-white tabular-nums">
                                                    {team.total_points}
                                                </div>
                                                <div className="text-[10px] text-flap-muted">{t.common.points}</div>
                                            </div>
                                            <div className="rounded bg-emerald-950/70 px-3 py-1.5 text-right">
                                                <div className="font-mono text-sm font-bold text-emerald-300 tabular-nums">
                                                    +{team.points_last_7d}
                                                </div>
                                                <div className="text-[10px] text-emerald-200">{t.teams.growth7d}</div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {auth.user && !isMyTeam && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="amber"
                                                    onClick={() =>
                                                        router.post(`/teams/${team.slug}/join`, {}, { preserveScroll: true })
                                                    }
                                                >
                                                    {t.teams.joinTeamBtn}
                                                </Button>
                                            )}
                                            {isMyTeam && (
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                                                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                                </span>
                                            )}
                                            <Button asChild size="sm" variant="outline">
                                                <Link href={`/teams/${team.slug}`}>
                                                    {t.teams.viewSquad}
                                                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </section>
            </div>

            {/* Create Squad Modal */}
            <Modal open={createOpen} onOpenChange={setCreateOpen} title={t.teams.createModalTitle}>
                <form onSubmit={handleCreateTeam} className="space-y-4">
                    <div>
                        <label htmlFor="team_name" className="block text-sm font-semibold text-brand-navy">
                            {t.teams.teamNameLabel}
                        </label>
                        <input
                            id="team_name"
                            type="text"
                            required
                            minLength={3}
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2 text-sm"
                        />
                        {form.errors.name && <p className="mt-1 text-xs text-destructive">{form.errors.name}</p>}
                    </div>

                    <div>
                        <label htmlFor="desc_id" className="block text-sm font-semibold text-brand-navy">
                            {t.teams.teamDescIdLabel}
                        </label>
                        <textarea
                            id="desc_id"
                            rows={2}
                            required
                            minLength={10}
                            value={form.data.description_id}
                            onChange={(e) => form.setData('description_id', e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-input bg-white p-3 text-sm"
                        />
                        {form.errors.description_id && (
                            <p className="mt-1 text-xs text-destructive">{form.errors.description_id}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="desc_en" className="block text-sm font-semibold text-brand-navy">
                            {t.teams.teamDescEnLabel}
                        </label>
                        <textarea
                            id="desc_en"
                            rows={2}
                            required
                            minLength={10}
                            value={form.data.description_en}
                            onChange={(e) => form.setData('description_en', e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-input bg-white p-3 text-sm"
                        />
                        {form.errors.description_en && (
                            <p className="mt-1 text-xs text-destructive">{form.errors.description_en}</p>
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
