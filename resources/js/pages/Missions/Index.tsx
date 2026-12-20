import { Head, Link, router, usePage } from '@inertiajs/react';
import { Compass, RotateCcw, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MissionTicketCard } from '@/components/missions/MissionTicketCard';
import { Button } from '@/components/ui/Button';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { Mission, MissionCategory, MissionDifficulty, SharedProps, VerificationMode } from '@/types/models';

interface MissionsIndexProps {
    missions: Mission[];
    compassMissions: Mission[];
    filters: {
        q: string;
        category: string;
        difficulty: string;
        mode: string;
    };
}

export default function MissionsIndex({ missions, compassMissions, filters }: MissionsIndexProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, pick } = useT();
    const [searchText, setSearchText] = useState(filters.q);

    useEffect(() => {
        setSearchText(filters.q);
    }, [filters.q]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchText !== filters.q) {
                applyFilter({ q: searchText });
            }
        }, 260);
        return () => clearTimeout(timer);
    }, [searchText]);

    const applyFilter = (patch: Partial<MissionsIndexProps['filters']>) => {
        const merged = {
            ...filters,
            q: patch.q !== undefined ? patch.q : searchText,
            ...patch,
        };
        const params: Record<string, string> = {};
        if (merged.q.trim()) params.q = merged.q.trim();
        if (merged.category) params.category = merged.category;
        if (merged.difficulty) params.difficulty = merged.difficulty;
        if (merged.mode) params.mode = merged.mode;

        router.get('/missions', params, { preserveState: true, preserveScroll: true, replace: true });
    };

    const hasActiveFilters = Boolean(filters.q || filters.category || filters.difficulty || filters.mode);

    const categories: Array<'' | MissionCategory> = ['', 'technology', 'language', 'leadership'];
    const difficulties: Array<'' | MissionDifficulty> = ['', 'beginner', 'intermediate', 'advanced'];
    const modes: Array<'' | VerificationMode> = ['', 'instant', 'admin_review'];

    return (
        <AppLayout>
            <Head title={t.missions.title} />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="font-display text-3xl font-extrabold text-brand-navy">{t.missions.title}</h1>
                        <p className="mt-1.5 text-sm text-ink-muted">{t.missions.subtitle}</p>
                    </div>
                    <div className="font-mono text-xs font-semibold text-ink-muted tabular-nums">
                        {missions.length} {t.nav.missions.toLowerCase()}
                    </div>
                </header>

                {/* Expedition Compass Recommendation Strip */}
                {auth.user && compassMissions.length > 0 && !hasActiveFilters && (
                    <section className="mt-6 rounded-xl border border-brand-navy/15 bg-brand-navy p-5 text-white sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <Compass className="h-5 w-5 text-accent-amber" aria-hidden="true" />
                                <div>
                                    <h2 className="font-display text-base font-extrabold text-white">
                                        {t.missions.compassBannerTitle}
                                    </h2>
                                    <p className="text-xs text-slate-300">
                                        {t.missions.compassBannerSub}{' '}
                                        {auth.user.interests.map((c) => t.categories[c]).join(' · ')}
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/onboarding"
                                className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-semibold text-accent-amber hover:underline md:min-h-[32px]"
                            >
                                {t.onboarding.title} →
                            </Link>
                        </div>

                        <div className="mt-4 grid gap-3 md:grid-cols-3">
                            {compassMissions.map((m) => (
                                <Link
                                    key={m.id}
                                    href={`/missions/${m.slug}`}
                                    className="flex flex-col justify-between rounded-lg border border-white/15 bg-white/8 p-4 transition-colors hover:bg-white/15"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-[11px] font-semibold text-accent-amber">
                                                {m.code}
                                            </span>
                                            <span className="font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                                                +{m.points} {t.common.points}
                                            </span>
                                        </div>
                                        <p className="mt-2 font-display text-sm font-bold text-white">
                                            {pick(m.title_id, m.title_en)}
                                        </p>
                                    </div>
                                    <div className="mt-3 flex items-center justify-between text-[11px] text-slate-300">
                                        <span>{t.difficulties[m.difficulty]}</span>
                                        <span className="font-mono tabular-nums">
                                            {m.estimated_minutes} {t.common.minutes}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* Search & Filters */}
                <section
                    aria-label="Mission filters"
                    className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-4 sm:p-5"
                >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="relative flex-1">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
                                aria-hidden="true"
                            />
                            <input
                                type="search"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder={t.missions.searchPlaceholder}
                                aria-label={t.missions.searchPlaceholder}
                                className="min-h-[44px] w-full rounded-lg border border-input bg-surface-bg py-2 pr-4 pl-10 text-sm text-ink-body placeholder:text-ink-muted"
                            />
                        </div>

                        {hasActiveFilters && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setSearchText('');
                                    router.get('/missions', {}, { preserveState: true, replace: true });
                                }}
                            >
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                {t.missions.resetFilters}
                            </Button>
                        )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border-hairline pt-4">
                        {/* Category Pills */}
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="mr-1 text-xs font-semibold text-ink-muted">{t.missions.filterCategory}:</span>
                            {categories.map((cat) => (
                                <button
                                    key={cat || 'all-cat'}
                                    type="button"
                                    onClick={() => applyFilter({ category: cat })}
                                    className={cn(
                                        'min-h-[44px] rounded-full px-3.5 text-xs font-semibold transition-colors md:min-h-[34px] md:px-3 cursor-pointer',
                                        filters.category === cat
                                            ? 'bg-brand-navy text-white'
                                            : 'bg-muted text-ink-body hover:bg-secondary',
                                    )}
                                >
                                    {cat ? t.categories[cat] : t.common.all}
                                </button>
                            ))}
                        </div>

                        {/* Difficulty Pills */}
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="mr-1 text-xs font-semibold text-ink-muted">
                                {t.missions.filterDifficulty}:
                            </span>
                            {difficulties.map((diff) => (
                                <button
                                    key={diff || 'all-diff'}
                                    type="button"
                                    onClick={() => applyFilter({ difficulty: diff })}
                                    className={cn(
                                        'min-h-[44px] rounded-full px-3.5 text-xs font-semibold transition-colors md:min-h-[34px] md:px-3 cursor-pointer',
                                        filters.difficulty === diff
                                            ? 'bg-brand-blue text-white'
                                            : 'bg-muted text-ink-body hover:bg-secondary',
                                    )}
                                >
                                    {diff ? t.difficulties[diff] : t.common.all}
                                </button>
                            ))}
                        </div>

                        {/* Verification Mode Pills */}
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="mr-1 text-xs font-semibold text-ink-muted">{t.missions.filterMode}:</span>
                            {modes.map((mode) => (
                                <button
                                    key={mode || 'all-mode'}
                                    type="button"
                                    onClick={() => applyFilter({ mode })}
                                    className={cn(
                                        'min-h-[44px] rounded-full px-3.5 text-xs font-semibold transition-colors md:min-h-[34px] md:px-3 cursor-pointer',
                                        filters.mode === mode
                                            ? 'bg-accent-amber text-brand-navy'
                                            : 'bg-muted text-ink-body hover:bg-secondary',
                                    )}
                                >
                                    {mode === 'instant'
                                        ? t.common.instantMode
                                        : mode === 'admin_review'
                                          ? t.common.reviewMode
                                          : t.common.all}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Mission Ticket List */}
                <section className="mt-6 flex flex-col gap-4" aria-label="Mission list">
                    {missions.length === 0 ? (
                        <div className="rounded-xl border border-border-hairline bg-surface-card p-10 text-center">
                            <p className="text-sm font-medium text-ink-muted">{t.missions.emptyState}</p>
                        </div>
                    ) : (
                        missions.map((mission) => <MissionTicketCard key={mission.id} mission={mission} />)
                    )}
                </section>

                {/* Hidden helper to ensure CategoryBadge tree-shaking stays clean */}
                <div className="sr-only">
                    <CategoryBadge category="technology" />
                </div>
            </div>
        </AppLayout>
    );
}
