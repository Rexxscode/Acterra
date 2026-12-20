import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Award, Globe2, TrendingUp, Users } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { countryLabel } from '@/components/ui/CategoryBadge';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import type { MissionCategory, SharedProps, Team } from '@/types/models';

interface TeamShowProps {
    team: Team;
}

export default function TeamShow({ team }: TeamShowProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, pick } = useT();
    const isMyTeam = auth.user?.team_id === team.id;

    const totalBreakdown =
        team.category_breakdown.technology + team.category_breakdown.language + team.category_breakdown.leadership;

    return (
        <AppLayout>
            <Head title={team.name} />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
                <Link
                    href="/teams"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand-navy"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    {t.common.back} · {t.teams.title}
                </Link>

                {/* Squad Header Card */}
                <section className="mt-4 rounded-xl border border-brand-navy bg-brand-navy p-6 text-white sm:p-8">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                                    {team.name}
                                </h1>
                                {isMyTeam && <Badge variant="gold">{t.teams.currentTeamBadge}</Badge>}
                            </div>
                            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                                {pick(team.description_id, team.description_en)}
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {team.schools.map((school) => (
                                    <span
                                        key={school}
                                        className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-slate-100"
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
                                onClick={() => router.post(`/teams/${team.slug}/join`)}
                            >
                                {t.teams.joinTeamBtn}
                            </Button>
                        )}
                    </div>

                    <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 sm:grid-cols-4">
                        <div>
                            <dt className="text-xs text-slate-300">{t.passport.totalPoints}</dt>
                            <dd className="mt-1 font-mono text-2xl font-bold text-accent-amber tabular-nums">
                                {team.total_points}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-slate-300">{t.teams.growth7d}</dt>
                            <dd className="mt-1 inline-flex items-center gap-1 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
                                <TrendingUp className="h-5 w-5" aria-hidden="true" />+{team.points_last_7d}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-slate-300">{t.teams.membersLabel}</dt>
                            <dd className="mt-1 inline-flex items-center gap-1.5 font-mono text-2xl font-bold text-white tabular-nums">
                                <Users className="h-5 w-5 text-slate-300" aria-hidden="true" />
                                {team.members_count}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-slate-300">{t.auth.country}</dt>
                            <dd className="mt-1 inline-flex items-center gap-1.5 font-mono text-lg font-bold text-white">
                                <Globe2 className="h-5 w-5 text-slate-300" aria-hidden="true" />
                                {team.country_codes.join(' · ')}
                            </dd>
                        </div>
                    </dl>
                </section>

                {/* Pillar Distribution + Individual Member Contributions */}
                <div className="mt-6 grid gap-6 lg:grid-cols-12">
                    <section className="rounded-xl border border-border-hairline bg-surface-card p-6 lg:col-span-4">
                        <h2 className="font-display text-base font-extrabold text-brand-navy">
                            {t.teams.pillarBreakdownTitle}
                        </h2>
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
                                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                                            <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <section className="rounded-xl border border-border-hairline bg-surface-card p-6 lg:col-span-8">
                        <h2 className="font-display text-base font-extrabold text-brand-navy">
                            {t.teams.membersContribTitle}
                        </h2>

                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border-hairline text-xs text-ink-muted">
                                        <th className="pb-2.5 font-semibold">{t.auth.name}</th>
                                        <th className="pb-2.5 font-semibold">{t.auth.school}</th>
                                        <th className="pb-2.5 text-right font-semibold">{t.common.stamps}</th>
                                        <th className="pb-2.5 text-right font-semibold">{t.common.points}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-hairline">
                                    {(team.members ?? []).map((member) => (
                                        <tr key={member.id}>
                                            <td className="py-3 font-semibold text-brand-navy">
                                                {member.name}
                                                {member.role === 'team_leader' && (
                                                    <Badge variant="amber" className="ml-2">
                                                        Leader
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="py-3 text-xs text-ink-muted">
                                                {member.school_name} · {countryLabel(member.country_code)}
                                            </td>
                                            <td className="py-3 text-right font-mono text-xs font-semibold text-brand-navy tabular-nums">
                                                <span className="inline-flex items-center gap-1">
                                                    <Award className="h-3.5 w-3.5 text-accent-amber-ink" aria-hidden="true" />
                                                    {member.stamps_count}
                                                </span>
                                            </td>
                                            <td className="py-3 text-right font-mono font-bold text-brand-blue tabular-nums">
                                                {member.total_points}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
