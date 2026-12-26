import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Award, BadgeCheck, CheckCircle2, Coins, Printer, Share2, Users } from 'lucide-react';
import { useRef, useState } from 'react';
import { BrandSymbol } from '@/components/brand/Logo';
import { InkStamp } from '@/components/passport/InkStamp';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CategoryBadge, countryLabel } from '@/components/ui/CategoryBadge';
import { CountUp } from '@/components/ui/CountUp';
import { Modal } from '@/components/ui/Modal';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { GSAP_EASE, gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import type { MissionCategory, PassportStamp, SharedProps } from '@/types/models';

interface SlotMission {
    id: number;
    slug: string;
    code: string;
    category: MissionCategory;
    stamp_code: string;
    title_id: string;
    title_en: string;
    points: number;
    verification_mode: 'instant' | 'admin_review';
}

interface TimelineItem {
    id: number;
    status: 'in_progress' | 'under_review' | 'approved' | 'revision_requested';
    mission_slug: string;
    mission_code: string;
    mission_category: MissionCategory;
    mission_title_id: string;
    mission_title_en: string;
    points: number;
    feedback: string | null;
    updated_at: string;
}

interface PassportShowProps {
    stamps: PassportStamp[];
    allSlots: SlotMission[];
    categoryProgress: Record<MissionCategory, { earned: number; total: number }>;
    timeline: TimelineItem[];
    team: { name: string; slug: string; total_points: number } | null;
}

const STAMP_TILTS = ['-rotate-6', 'rotate-3', '-rotate-2', 'rotate-4', '-rotate-3', 'rotate-2'];

export default function PassportShow({
    stamps,
    allSlots,
    categoryProgress,
    timeline,
    team,
}: PassportShowProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, locale, pick } = useT();
    const dateLocale = locale === 'en' ? 'en-GB' : 'id-ID';
    const user = auth.user!;

    const [activeCategory, setActiveCategory] = useState<'all' | MissionCategory>('all');
    const [selectedStamp, setSelectedStamp] = useState<PassportStamp | null>(null);
    const [summaryOpen, setSummaryOpen] = useState(false);
    const pageRef = useRef<HTMLDivElement>(null);
    const firstStampRender = useRef(true);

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

    useGSAP(
        () => {
            if (firstStampRender.current) {
                firstStampRender.current = false;
                return;
            }

            const root = pageRef.current;
            if (!root) return;

            const items = gsap.utils.toArray<HTMLElement>('[data-stamp-item]', root);
            if (items.length === 0) return;

            if (prefersReducedMotion()) {
                gsap.set(items, { clearProps: 'all' });
                return;
            }

            gsap.fromTo(
                items,
                { autoAlpha: 0, y: 12, scale: 0.97 },
                {
                    autoAlpha: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.38,
                    stagger: 0.025,
                    ease: GSAP_EASE.out,
                    clearProps: 'transform,opacity,visibility',
                },
            );
        },
        { dependencies: [activeCategory], scope: pageRef, revertOnUpdate: true },
    );

    const stampByMissionId = new Map(stamps.map((s) => [s.mission_id, s]));

    const visibleSlots =
        activeCategory === 'all' ? allSlots : allSlots.filter((slot) => slot.category === activeCategory);

    const tiers = [
        { key: 'explorer', label: t.passport.tierExplorer, minPoints: 0 },
        { key: 'navigator', label: t.passport.tierNavigator, minPoints: 350 },
        { key: 'captain', label: t.passport.tierCaptain, minPoints: 800 },
    ] as const;

    const currentTierIndex = user.total_points >= 800 ? 2 : user.total_points >= 350 ? 1 : 0;
    const tierLabel = tiers[currentTierIndex].label;
    const nextTier = tiers[currentTierIndex + 1] ?? null;
    const pointsNeeded = nextTier ? Math.max(0, nextTier.minPoints - user.total_points) : 0;

    const cleanName = user.name.toUpperCase().replace(/[^A-Z]/g, '<');
    const mrzLine1 = `P<${user.country_code}<<${cleanName}`.padEnd(36, '<').slice(0, 36);
    const mrzLine2 = `${user.explorer_code.replace(/-/g, '')}<<${user.country_code}2026<PTS${String(user.total_points).padStart(4, '0')}`
        .padEnd(36, '<')
        .slice(0, 36);

    return (
        <AppLayout>
            <Head title={t.passport.title} />

            <div ref={pageRef} className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
                <header data-reveal="up" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="font-display text-3xl font-medium tracking-[-0.015em] text-brand-navy">
                            {t.passport.title}
                        </h1>
                        <p className="mt-2 text-sm text-ink-muted">{t.passport.subtitle}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setSummaryOpen(true)}>
                            <Share2 className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                            {t.passport.shareCardBtn}
                        </Button>
                        <Button asChild variant="primary" size="sm">
                            <Link href="/missions">{t.home.ctaExplore}</Link>
                        </Button>
                    </div>
                </header>

                {/* Open Impact Passport Spread (Signature Moment) */}
                <section
                    data-reveal="up"
                    data-reveal-delay="60"
                    aria-label={t.passport.bookletLabel}
                    className="mt-6 grid overflow-hidden rounded-2xl border border-brand-navy/15 bg-surface-card lg:grid-cols-12"
                >
                    {/* Left Page: Identity, Progress & Visa Tier Clearance Ladder */}
                    <div className="flex flex-col justify-between border-b border-border-hairline bg-surface-card lg:col-span-5 lg:border-r lg:border-b-0">
                        <div>
                            <div className="flex items-center justify-between bg-brand-navy-solid px-6 py-4 text-white">
                                <span className="font-display text-xs font-medium text-flap-text">
                                    {t.passport.passportHeader}
                                </span>
                                <BrandSymbol className="h-5 w-5 text-accent-amber" title="ACTERRA" />
                            </div>

                            <div className="p-6">
                                <div className="flex items-center gap-4">
                                    <UserAvatar
                                        name={user.name}
                                        src={user.avatar_url}
                                        size="lg"
                                        className="h-16 w-16 rounded-xl"
                                        fallbackClassName="font-display text-xl font-medium text-accent-amber"
                                    />
                                    <div className="min-w-0">
                                        <h2 className="truncate font-display text-xl font-semibold text-brand-navy">
                                            {user.name}
                                        </h2>
                                        <p className="truncate text-sm text-ink-muted">
                                            {user.school_name || t.roles[user.role]} · {countryLabel(user.country_code, t.common.countryNames)}
                                        </p>
                                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-accent-amber px-2.5 py-0.5 text-xs font-medium text-brand-navy-solid">
                                            <Award className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                            {tierLabel}
                                        </div>
                                    </div>
                                </div>

                                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border-hairline pt-5">
                                    <div>
                                        <dt className="text-xs text-ink-muted">{t.passport.explorerCode}</dt>
                                        <dd className="mt-1 font-mono text-sm font-medium text-brand-navy">
                                            {user.explorer_code}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-ink-muted">{t.passport.totalPoints}</dt>
                                        <dd className="mt-1 font-mono text-lg font-medium text-brand-blue tabular-nums">
                                            <CountUp value={user.total_points} /> {t.common.points}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-ink-muted">{t.passport.stampsCollected}</dt>
                                        <dd className="mt-1 font-mono text-sm font-medium text-brand-navy tabular-nums">
                                            <CountUp value={stamps.length} /> / {allSlots.length}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-ink-muted">{t.nav.teams}</dt>
                                        <dd className="mt-1 text-sm font-medium text-brand-navy">
                                            {team ? (
                                                <Link
                                                    href={`/teams/${team.slug}`}
                                                    className="inline-flex min-h-9 items-center gap-1.5 text-brand-blue hover:underline"
                                                >
                                                    <Users className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                                    <span className="truncate">{team.name}</span>
                                                </Link>
                                            ) : (
                                                <Link
                                                    href="/teams"
                                                    className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-brand-blue hover:underline"
                                                >
                                                    {t.teams.joinTeamBtn}
                                                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                                </Link>
                                            )}
                                        </dd>
                                    </div>
                                </dl>

                                {/* Pillar Progress Bars */}
                                <div className="mt-6 border-t border-border-hairline pt-5">
                                    <h3 className="font-display text-sm font-medium text-brand-navy">
                                        {t.passport.categoryProgress}
                                    </h3>
                                    <div className="mt-3 space-y-3">
                                        {(['technology', 'language', 'leadership'] as MissionCategory[]).map((cat) => {
                                            const stat = categoryProgress[cat];
                                            const pct = stat.total > 0 ? Math.round((stat.earned / stat.total) * 100) : 0;
                                            const barColor =
                                                cat === 'technology'
                                                    ? 'bg-brand-blue'
                                                    : cat === 'language'
                                                      ? 'bg-status-teal'
                                                      : 'bg-accent-amber';

                                            return (
                                                <div key={cat}>
                                                    <div className="flex items-center justify-between text-xs font-medium">
                                                        <span className="text-brand-navy">{t.categories[cat]}</span>
                                                        <span className="font-mono text-ink-muted tabular-nums">
                                                            {stat.earned}/{stat.total}
                                                        </span>
                                                    </div>
                                                    <div
                                                        role="progressbar"
                                                        aria-label={t.categories[cat]}
                                                        aria-valuenow={pct}
                                                        aria-valuemin={0}
                                                        aria-valuemax={100}
                                                        className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
                                                    >
                                                        <div
                                                            data-progress-fill
                                                            data-progress-value={pct}
                                                            className={`h-full w-full origin-left rounded-full ${barColor}`}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Visa Tier Clearance Ladder */}
                                <div className="mt-6 border-t border-border-hairline pt-5">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="font-display text-sm font-medium text-brand-navy">
                                            {t.passport.tierLadderTitle}
                                        </h3>
                                        <span className="text-xs font-medium text-brand-blue">
                                            {nextTier
                                                ? `+${pointsNeeded} ${t.passport.pointsToNextTier} ${nextTier.label}`
                                                : t.passport.maxTierReached}
                                        </span>
                                    </div>
                                    <ol className="mt-3 space-y-2">
                                        {tiers.map((tier, idx) => {
                                            const reached = idx <= currentTierIndex;
                                            const isCurrent = idx === currentTierIndex;
                                            return (
                                                <li
                                                    key={tier.key}
                                                    className={cn(
                                                        'flex items-center justify-between rounded-lg px-3 py-2 text-xs',
                                                        isCurrent
                                                            ? 'bg-secondary font-medium text-brand-navy'
                                                            : reached
                                                              ? 'bg-status-success-soft/70 text-status-success-text'
                                                              : 'bg-surface-bg text-ink-muted',
                                                    )}
                                                >
                                                    <span className="inline-flex items-center gap-2">
                                                        <CheckCircle2
                                                            className={cn(
                                                                'h-4 w-4 shrink-0',
                                                                reached ? 'text-status-success-text' : 'text-ink-muted/50',
                                                            )}
                                                            strokeWidth={1.5}
                                                            aria-hidden="true"
                                                        />
                                                        {tier.label}
                                                    </span>
                                                    <span className="font-mono tabular-nums">
                                                        {tier.minPoints}+ {t.common.points}
                                                    </span>
                                                </li>
                                            );
                                        })}
                                    </ol>
                                </div>
                            </div>
                        </div>

                        {/* Authentic MRZ Expedition Strip */}
                        <div className="border-t border-border-hairline bg-surface-bg px-6 py-3 font-mono text-xs leading-relaxed tracking-widest text-ink-muted">
                            <div className="truncate">{mrzLine1}</div>
                            <div className="truncate">{mrzLine2}</div>
                        </div>
                    </div>

                    {/* Right Page: Unboxed Passport Stamp Paper */}
                    <div className="bg-surface-bg/35 p-6 lg:col-span-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="font-display text-lg font-semibold text-brand-navy">
                                {t.passport.stampsGalleryTitle}
                            </h2>
                            <div
                                className="flex flex-wrap gap-2"
                                role="tablist"
                                aria-label={t.passport.stampFilterLabel}
                            >
                                {(['all', 'technology', 'language', 'leadership'] as const).map((tab) => (
                                    <button
                                        key={tab}
                                        id={`passport-tab-${tab}`}
                                        type="button"
                                        role="tab"
                                        aria-selected={activeCategory === tab}
                                        aria-controls="passport-stamps-panel"
                                        onClick={() => setActiveCategory(tab)}
                                        className={cn(
                                            'min-h-11 rounded-lg px-3 text-xs font-medium transition-colors duration-150 md:min-h-9 cursor-pointer',
                                            activeCategory === tab
                                                ? 'bg-brand-navy-solid text-white'
                                                : 'border border-border-hairline bg-surface-card text-ink-muted hover:bg-secondary hover:text-brand-navy',
                                        )}
                                    >
                                        {tab === 'all' ? t.common.all : t.categories[tab]}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* First-Time Starter Launchpad */}
                        {stamps.length === 0 && (
                            <div
                                data-reveal="up"
                                className="mt-5 flex flex-col justify-between gap-4 rounded-xl bg-brand-navy-solid p-5 text-white sm:flex-row sm:items-center"
                            >
                                <div>
                                    <p className="inline-flex items-center gap-2 font-display text-sm font-medium text-accent-amber">
                                        <BrandSymbol className="h-4 w-4" />
                                        {t.passport.starterTitle}
                                    </p>
                                    <p className="mt-1 text-xs text-flap-muted">{t.passport.starterDesc}</p>
                                </div>
                                <Button asChild variant="amber" size="sm" className="shrink-0">
                                    <Link href="/missions?difficulty=beginner&mode=instant">
                                        {t.passport.starterCta}
                                        <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                    </Link>
                                </Button>
                            </div>
                        )}

                        {/* Passport Paper Visa Grid — circular stamps directly on ruled paper */}
                        <div
                            key={activeCategory}
                            id="passport-stamps-panel"
                            role="tabpanel"
                            aria-labelledby={`passport-tab-${activeCategory}`}
                            className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border-hairline bg-border-hairline/70 sm:grid-cols-3"
                        >
                            {visibleSlots.map((slot, idx) => {
                                const earned = stampByMissionId.get(slot.id);
                                const tiltClass = STAMP_TILTS[idx % STAMP_TILTS.length];

                                if (earned) {
                                    return (
                                        <button
                                            key={slot.id}
                                            type="button"
                                            data-stamp-item
                                            data-reveal="zoom"
                                            data-reveal-delay={Math.min((idx % 6) * 40, 160)}
                                            onClick={() => setSelectedStamp(earned)}
                                            className="group flex flex-col items-center justify-between bg-surface-card px-3 py-5 text-center transition-colors duration-150 hover:bg-info-soft/45 cursor-pointer"
                                        >
                                            <InkStamp
                                                stampCode={earned.stamp_code}
                                                category={earned.category}
                                                verificationBadge={earned.verification_badge}
                                                awardedAt={earned.awarded_at}
                                                size="sm"
                                                tiltClass={`${tiltClass} group-hover:rotate-0`}
                                            />
                                            <p className="mt-3 text-xs leading-snug font-medium text-brand-navy">
                                                {pick(earned.mission_title_id, earned.mission_title_en)}
                                            </p>
                                            <span className="mt-1 font-mono text-xs text-status-success-text tabular-nums">
                                                +{earned.points_awarded} {t.common.points}
                                            </span>
                                        </button>
                                    );
                                }

                                return (
                                    <Link
                                        key={slot.id}
                                        href={`/missions/${slot.slug}`}
                                        data-stamp-item
                                        data-reveal="zoom"
                                        data-reveal-delay={Math.min((idx % 6) * 40, 160)}
                                        className="flex flex-col items-center justify-between bg-surface-card/90 px-3 py-5 text-center transition-colors duration-150 hover:bg-surface-card"
                                    >
                                        <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border border-dashed border-ink-muted/45 px-2 text-ink-muted">
                                            <span className="font-mono text-xs font-medium">{slot.stamp_code}</span>
                                            <span className="mt-1 text-xs leading-tight">{t.passport.awaitingSlot}</span>
                                        </div>
                                        <p className="mt-3 text-xs leading-snug font-medium text-ink-body">
                                            {pick(slot.title_id, slot.title_en)}
                                        </p>
                                        <span className="mt-1 font-mono text-xs text-brand-blue tabular-nums">
                                            +{slot.points} {t.common.points}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Chronological Expedition Activity Log */}
                <section
                    data-reveal="up"
                    className="mt-8 rounded-xl border border-border-hairline bg-surface-card p-6"
                >
                    <h2 className="font-display text-lg font-semibold text-brand-navy">{t.passport.timelineTitle}</h2>

                    {timeline.length === 0 ? (
                        <p className="mt-3 text-sm text-ink-muted">{t.passport.noTimeline}</p>
                    ) : (
                        <ol className="mt-4 divide-y divide-border-hairline">
                            {timeline.map((item, idx) => (
                                <li
                                    key={item.id}
                                    data-reveal="up"
                                    data-reveal-delay={Math.min(idx * 50, 200)}
                                    className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                                >
                                    <div className="flex flex-wrap items-center gap-3">
                                        <CategoryBadge category={item.mission_category} />
                                        <Link
                                            href={`/missions/${item.mission_slug}`}
                                            className="inline-flex min-h-11 items-center text-sm font-medium text-brand-navy hover:text-brand-blue sm:min-h-0"
                                        >
                                            {pick(item.mission_title_id, item.mission_title_en)}
                                        </Link>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Badge
                                            variant={
                                                item.status === 'approved'
                                                    ? 'success'
                                                    : item.status === 'under_review'
                                                      ? 'amber'
                                                      : item.status === 'revision_requested'
                                                        ? 'danger'
                                                        : 'blue'
                                            }
                                        >
                                            {item.status === 'approved' && (
                                                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                            )}
                                            {t.statuses[item.status]}
                                        </Badge>
                                        <span className="font-mono text-xs text-ink-muted tabular-nums">
                                            {new Date(item.updated_at).toLocaleDateString(dateLocale, {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>
            </div>

            {/* Stamp Detail Modal */}
            <Modal
                open={Boolean(selectedStamp)}
                onOpenChange={(open) => {
                    if (!open) setSelectedStamp(null);
                }}
                title={selectedStamp ? pick(selectedStamp.mission_title_id, selectedStamp.mission_title_en) : ''}
                description={
                    selectedStamp?.verification_badge === 'verified_gold'
                        ? t.common.verifiedGold
                        : t.common.standardStamp
                }
            >
                {selectedStamp && (
                    <div className="flex flex-col items-center py-3 text-center">
                        <InkStamp
                            stampCode={selectedStamp.stamp_code}
                            category={selectedStamp.category}
                            verificationBadge={selectedStamp.verification_badge}
                            awardedAt={selectedStamp.awarded_at}
                            size="lg"
                        />
                        <p className="mt-4 font-mono text-sm font-medium text-status-success-text tabular-nums">
                            +{selectedStamp.points_awarded} {t.common.points}
                        </p>
                        <div className="mt-5 flex gap-2">
                            <Button asChild variant="outline" size="sm">
                                <Link href={`/missions/${selectedStamp.mission_slug}`}>{t.missions.viewResult}</Link>
                            </Button>
                            <Button type="button" variant="navy" size="sm" onClick={() => setSelectedStamp(null)}>
                                {t.common.close}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Shareable / Printable Impact Card Modal */}
            <Modal
                open={summaryOpen}
                onOpenChange={setSummaryOpen}
                title={t.passport.shareCardBtn}
                description={t.passport.passportHeader}
            >
                <div className="impact-card-printable rounded-xl bg-brand-navy-solid p-6 text-white">
                    <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-display text-sm font-medium text-white">
                            <BrandSymbol className="h-4 w-4 text-accent-amber" />
                            {t.common.impactCardLabel}
                        </span>
                        <span className="font-mono text-xs text-accent-amber">{user.explorer_code}</span>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                        <UserAvatar
                            name={user.name}
                            src={user.avatar_url}
                            size="md"
                            className="h-10 w-10 rounded-lg border border-white/20"
                            fallbackClassName="bg-white/10 text-xs text-accent-amber"
                        />
                        <div className="min-w-0">
                            <p className="truncate font-display text-xl font-medium">{user.name}</p>
                            <p className="truncate text-xs text-flap-muted">
                                {user.school_name || t.roles[user.role]} · {countryLabel(user.country_code, t.common.countryNames)} ·{' '}
                                {tierLabel}
                            </p>
                        </div>
                    </div>
                    <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/15 pt-4 text-center">
                        <div className="flex flex-col items-center">
                            <Coins className="h-4 w-4 text-accent-amber" strokeWidth={1.75} aria-hidden="true" />
                            <div className="mt-1 font-mono text-lg font-medium text-accent-amber tabular-nums">
                                {user.total_points}
                            </div>
                            <div className="text-xs text-flap-muted">{t.common.points}</div>
                        </div>
                        <div className="flex flex-col items-center">
                            <Award className="h-4 w-4 text-white" strokeWidth={1.75} aria-hidden="true" />
                            <div className="mt-1 font-mono text-lg font-medium text-white tabular-nums">{stamps.length}</div>
                            <div className="text-xs text-flap-muted">{t.common.stamps}</div>
                        </div>
                        <div className="flex flex-col items-center">
                            <BadgeCheck className="h-4 w-4 text-status-live" strokeWidth={1.75} aria-hidden="true" />
                            <div className="mt-1 font-mono text-lg font-medium text-status-live tabular-nums">
                                {stamps.filter((s) => s.verification_badge === 'verified_gold').length}
                            </div>
                            <div className="text-xs text-flap-muted">{t.common.goldShort}</div>
                        </div>
                    </div>
                    <div className="mt-4 border-t border-white/10 pt-3 font-mono text-xs tracking-widest text-flap-muted">
                        <div className="truncate">{mrzLine1}</div>
                    </div>
                </div>
                <div className="no-print mt-4 flex justify-end gap-2">
                    <Button type="button" variant="primary" size="sm" onClick={() => window.print()}>
                        <Printer className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        {t.passport.printCardBtn}
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => setSummaryOpen(false)}>
                        {t.common.close}
                    </Button>
                </div>
            </Modal>
        </AppLayout>
    );
}
