import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Compass, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MissionTicketCard } from '@/components/missions/MissionTicketCard';
import { AccordionPanel } from '@/components/ui/AccordionPanel';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { primePaperTearSound } from '@/lib/paperTear';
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
        max_time?: string;
    };
}

export default function MissionsIndex({ missions, compassMissions, filters }: MissionsIndexProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, pick } = useT();
    const [searchText, setSearchText] = useState(filters.q);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    useEffect(() => {
        setSearchText(filters.q);
    }, [filters.q]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const idle = window.requestIdleCallback
            ? window.requestIdleCallback(() => primePaperTearSound(), { timeout: 2000 })
            : window.setTimeout(() => primePaperTearSound(), 800);
        return () => {
            if (window.cancelIdleCallback && typeof idle === 'number') {
                window.cancelIdleCallback(idle);
            }
            window.clearTimeout(idle as number);
        };
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchText !== filters.q) {
                applyFilter({ q: searchText });
            }
        }, 250);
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
        if (merged.max_time) params.max_time = merged.max_time;

        router.get('/missions', params, { preserveState: true, preserveScroll: true, replace: true });
    };

    const resetAllFilters = () => {
        setSearchText('');
        router.get('/missions', {}, { preserveState: true, replace: true });
    };

    const currentMaxTime = filters.max_time ?? '';
    const secondaryFilterCount =
        (filters.difficulty ? 1 : 0) + (filters.mode ? 1 : 0) + (currentMaxTime ? 1 : 0);
    const hasActiveFilters = Boolean(
        filters.q || filters.category || filters.difficulty || filters.mode || currentMaxTime,
    );

    const categories: Array<'' | MissionCategory> = ['', 'technology', 'language', 'leadership'];
    const difficulties: Array<'' | MissionDifficulty> = ['', 'beginner', 'intermediate', 'advanced'];
    const modes: Array<'' | VerificationMode> = ['', 'instant', 'admin_review'];
    const durations: Array<{ value: string; label: string }> = [
        { value: '', label: t.common.all },
        { value: '20', label: t.missions.durationUnder20 },
        { value: '45', label: t.missions.durationUnder45 },
        { value: '60', label: t.missions.durationUnder60 },
    ];

    return (
        <AppLayout>
            <Head title={t.missions.title} />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
                <header data-reveal="up" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="font-display text-3xl font-medium tracking-[-0.015em] text-brand-navy">
                            {t.missions.title}
                        </h1>
                        <p className="mt-2 text-sm text-ink-muted">{t.missions.subtitle}</p>
                    </div>
                    <div role="status" aria-live="polite" className="font-mono text-xs text-ink-muted tabular-nums">
                        {missions.length} {t.nav.missions.toLowerCase()}
                    </div>
                </header>

                {/* Compact Expedition Compass Strip */}
                {auth.user && compassMissions.length > 0 && !hasActiveFilters && (
                    <section data-reveal="up" className="mt-6 overflow-hidden rounded-xl bg-brand-navy-solid text-white">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                            <div className="flex items-center gap-3">
                                <Compass className="h-4 w-4 shrink-0 text-accent-amber" strokeWidth={1.5} aria-hidden="true" />
                                <div>
                                    <h2 className="font-display text-base font-medium text-white">
                                        {t.missions.compassBannerTitle}
                                    </h2>
                                    <p className="text-xs text-flap-muted">
                                        {t.missions.compassBannerSub}{' '}
                                        {auth.user.interests.map((c) => t.categories[c]).join(' · ')}
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/onboarding"
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-accent-amber hover:underline md:min-h-8"
                            >
                                {t.onboarding.title}
                                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                            </Link>
                        </div>

                        <div className="grid divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
                            {compassMissions.map((m) => (
                                <Link
                                    key={m.id}
                                    href={`/missions/${m.slug}`}
                                    className="flex flex-col justify-between px-5 py-4 transition-colors duration-150 hover:bg-white/10"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-xs text-accent-amber">{m.code}</span>
                                            <span className="font-mono text-xs text-status-live tabular-nums">
                                                +{m.points} {t.common.points}
                                            </span>
                                        </div>
                                        <p className="mt-2 font-display text-sm font-medium text-white">
                                            {pick(m.title_id, m.title_en)}
                                        </p>
                                    </div>
                                    <div className="mt-3 flex items-center justify-between text-xs text-flap-muted">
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

                {/* Search & Progressive-Disclosure Filters (8px control radius, 4px rhythm) */}
                <section
                    data-reveal="up"
                    data-reveal-delay="60"
                    aria-label={t.missions.filtersLabel}
                    className="mt-6 rounded-xl border border-border-hairline bg-surface-card p-4 sm:p-5"
                >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative flex-1">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                            <input
                                type="search"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder={t.missions.searchPlaceholder}
                                aria-label={t.missions.searchPlaceholder}
                                className="min-h-11 w-full rounded-lg border border-input bg-surface-bg py-2 pr-4 pl-10 text-sm text-ink-body placeholder:text-ink-muted"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                aria-expanded={mobileFiltersOpen}
                                aria-controls="secondary-mission-filters"
                                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                                className="flex-1 sm:flex-none md:hidden"
                            >
                                <SlidersHorizontal className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                {t.missions.filtersButton}
                                {secondaryFilterCount > 0 && (
                                    <span className="rounded-md bg-brand-navy-solid px-1.5 py-0.5 font-mono text-xs text-white">
                                        {secondaryFilterCount}
                                    </span>
                                )}
                            </Button>

                            {hasActiveFilters && (
                                <Button type="button" variant="outline" size="sm" onClick={resetAllFilters}>
                                    <RotateCcw className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                    {t.missions.resetFilters}
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Primary Pillar Row */}
                    <div
                        role="group"
                        aria-label={t.missions.filterCategory}
                        className="mt-4 flex items-start gap-2 border-t border-border-hairline pt-4"
                    >
                        <span className="inline-flex min-h-11 w-[4.5rem] shrink-0 items-center text-xs font-medium text-ink-muted md:min-h-9">
                            {t.missions.filterCategory}:
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                            {categories.map((cat) => (
                                <button
                                    key={cat || 'all-cat'}
                                    type="button"
                                    aria-pressed={filters.category === cat}
                                    onClick={() => applyFilter({ category: cat })}
                                    className={cn(
                                        'min-h-11 rounded-lg px-3 text-xs font-medium transition-colors duration-150 md:min-h-9 cursor-pointer',
                                        filters.category === cat
                                            ? 'bg-brand-navy-solid text-white'
                                            : 'bg-muted text-ink-body hover:bg-secondary',
                                    )}
                                >
                                    {cat ? t.categories[cat] : t.common.all}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Secondary Filters (GSAP accordion on mobile, always open on desktop) */}
                    <AccordionPanel id="secondary-mission-filters" open={mobileFiltersOpen} desktopAlwaysOpen>
                        <div className="mt-3 flex flex-col gap-3 border-t border-border-hairline pt-3">
                                <div
                                    role="group"
                                    aria-label={t.missions.filterDifficulty}
                                    className="flex items-start gap-2"
                                >
                                    <span className="inline-flex min-h-11 w-[4.5rem] shrink-0 items-center text-xs font-medium text-ink-muted md:min-h-9">
                                        {t.missions.filterDifficulty}:
                                    </span>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {difficulties.map((diff) => (
                                            <button
                                                key={diff || 'all-diff'}
                                                type="button"
                                                aria-pressed={filters.difficulty === diff}
                                                onClick={() => applyFilter({ difficulty: diff })}
                                                className={cn(
                                                    'min-h-11 rounded-lg px-3 text-xs font-medium transition-colors duration-150 md:min-h-9 cursor-pointer',
                                                    filters.difficulty === diff
                                                        ? 'bg-brand-navy-solid text-white'
                                                        : 'bg-muted text-ink-body hover:bg-secondary',
                                                )}
                                            >
                                                {diff ? t.difficulties[diff] : t.common.all}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div
                                    role="group"
                                    aria-label={t.missions.filterDuration}
                                    className="flex items-start gap-2"
                                >
                                    <span className="inline-flex min-h-11 w-[4.5rem] shrink-0 items-center text-xs font-medium text-ink-muted md:min-h-9">
                                        {t.missions.filterDuration}:
                                    </span>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {durations.map((dur) => (
                                            <button
                                                key={dur.value || 'all-dur'}
                                                type="button"
                                                aria-pressed={currentMaxTime === dur.value}
                                                onClick={() => applyFilter({ max_time: dur.value })}
                                                className={cn(
                                                    'min-h-11 rounded-lg px-3 text-xs font-medium transition-colors duration-150 md:min-h-9 cursor-pointer',
                                                    currentMaxTime === dur.value
                                                        ? 'bg-brand-navy-solid text-white'
                                                        : 'bg-muted text-ink-body hover:bg-secondary',
                                                )}
                                            >
                                                {dur.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div
                                    role="group"
                                    aria-label={t.missions.filterMode}
                                    className="flex items-start gap-2"
                                >
                                    <span className="inline-flex min-h-11 w-[4.5rem] shrink-0 items-center text-xs font-medium text-ink-muted md:min-h-9">
                                        {t.missions.filterMode}:
                                    </span>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {modes.map((mode) => (
                                            <button
                                                key={mode || 'all-mode'}
                                                type="button"
                                                aria-pressed={filters.mode === mode}
                                                onClick={() => applyFilter({ mode })}
                                                className={cn(
                                                    'min-h-11 rounded-lg px-3 text-xs font-medium transition-colors duration-150 md:min-h-9 cursor-pointer',
                                                    filters.mode === mode
                                                        ? 'bg-brand-navy-solid text-white'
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
                            </div>
                    </AccordionPanel>
                </section>

                {/* Mission Ticket List */}
                <section
                    data-mission-list
                    className="mt-6 flex flex-col gap-4"
                    aria-labelledby="mission-list-heading"
                >
                    <h2 id="mission-list-heading" className="sr-only">
                        {t.missions.listHeading}
                    </h2>
                    {missions.length === 0 ? (
                        <div className="rounded-xl border border-border-hairline bg-surface-card p-10 text-center">
                            <p className="text-sm text-ink-muted">{t.missions.emptyState}</p>
                            {hasActiveFilters && (
                                <div className="mt-4">
                                    <Button type="button" variant="outline" size="sm" onClick={resetAllFilters}>
                                        <RotateCcw className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                        {t.missions.resetFilters}
                                    </Button>
                                </div>
                            )}
                        </div>
                    ) : (
                        missions.map((mission, idx) => (
                            <div key={mission.id} data-reveal="up" data-reveal-delay={Math.min((idx % 5) * 50, 200)}>
                                <MissionTicketCard mission={mission} />
                            </div>
                        ))
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
