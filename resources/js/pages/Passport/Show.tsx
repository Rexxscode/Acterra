import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    Check,
    CheckCircle2,
    Clock,
    Compass,
    Cpu,
    Languages,
    Link2,
    Printer,
    Share2,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { useRef, useState } from 'react';
import QRCode from 'react-qr-code';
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
import type {
    MissionCategory,
    MissionDifficulty,
    PassportStamp,
    SharedProps,
    VerificationMode,
} from '@/types/models';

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

interface NextMission {
    id: number;
    slug: string;
    code: string;
    category: MissionCategory;
    difficulty: MissionDifficulty;
    estimated_minutes: number;
    points: number;
    verification_mode: VerificationMode;
    stamp_code: string;
    title_id: string;
    title_en: string;
    summary_id: string;
    summary_en: string;
}

interface PassportShowProps {
    stamps: PassportStamp[];
    allSlots: SlotMission[];
    categoryProgress: Record<MissionCategory, { earned: number; total: number }>;
    nextMission: NextMission | null;
    timeline: TimelineItem[];
    team: { name: string; slug: string; total_points: number } | null;
}

const STAMP_TILTS = ['-rotate-6', 'rotate-3', '-rotate-2', 'rotate-4', '-rotate-3', 'rotate-2'];

const CARD_STAMP_TONE: Record<MissionCategory, string> = {
    technology: 'border-[#8FBEFF]/85 text-[#8FBEFF]',
    language: 'border-[#6FD3C9]/85 text-[#6FD3C9]',
    leadership: 'border-[#F2A93B]/85 text-[#F2A93B]',
};

const CARD_CONTOUR_PATHS = [
    'M-40 44 C 130 8, 260 78, 430 42 S 720 6, 960 52',
    'M-40 104 C 140 62, 290 132, 470 96 S 740 62, 960 112',
    'M-40 168 C 150 122, 300 190, 490 152 S 760 120, 960 176',
    'M-40 232 C 160 188, 310 252, 500 218 S 770 186, 960 242',
    'M-40 298 C 160 254, 320 318, 510 284 S 770 252, 960 306',
    'M-40 364 C 160 320, 320 386, 510 350 S 780 318, 960 374',
    'M-40 430 C 160 386, 320 452, 510 416 S 780 384, 960 438',
    'M-40 496 C 160 452, 320 518, 510 482 S 780 450, 960 504',
];

export default function PassportShow({
    stamps,
    allSlots,
    categoryProgress,
    nextMission,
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
    const [linkCopied, setLinkCopied] = useState(false);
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

    const goldCount = stamps.filter((s) => s.verification_badge === 'verified_gold').length;
    const featuredStamp =
        stamps.length > 0
            ? [...stamps].sort((a, b) => new Date(b.awarded_at).getTime() - new Date(a.awarded_at).getTime())[0]
            : null;
    const featuredStampIsGold = featuredStamp?.verification_badge === 'verified_gold';
    const featuredStampTone = featuredStamp
        ? featuredStampIsGold
            ? 'border-[#F2A93B]/85 text-[#F2A93B]'
            : CARD_STAMP_TONE[featuredStamp.category]
        : '';
    const featuredStampParts = featuredStamp ? featuredStamp.stamp_code.split('-') : [];
    const featuredStampDate = featuredStamp
        ? new Date(featuredStamp.awarded_at)
              .toLocaleDateString(locale === 'en' ? 'en-GB' : 'id-ID', {
                  day: '2-digit',
                  month: 'short',
                  year: '2-digit',
              })
              .toUpperCase()
        : '';
    const tierProgress = nextTier ? Math.min(100, Math.round((user.total_points / nextTier.minPoints) * 100)) : 100;
    const passportIsPublic = Boolean(user.passport_is_public);
    const passportQrPath = `/p/${encodeURIComponent(user.explorer_code)}`;
    const passportQrValue = `${typeof window !== 'undefined' ? window.location.origin : ''}${passportQrPath}`;

    const copyPublicPassportLink = async () => {
        try {
            await navigator.clipboard.writeText(passportQrValue);
            setLinkCopied(true);
            window.setTimeout(() => setLinkCopied(false), 2200);
        } catch {
            setLinkCopied(false);
        }
    };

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

                {/* Pillar Balance Map & Next Mission Recommendation */}
                <section
                    data-reveal="up"
                    aria-labelledby="pillar-map-heading"
                    className="mt-8 grid gap-4 lg:grid-cols-12"
                >
                    <div className="rounded-xl border border-border-hairline bg-surface-card p-6 lg:col-span-7">
                        <h2
                            id="pillar-map-heading"
                            className="font-display text-lg font-semibold text-brand-navy"
                        >
                            {t.passport.pillarMapTitle}
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-ink-muted">{t.passport.pillarMapSubtitle}</p>

                        <div className="mt-5 grid gap-3 sm:grid-cols-3">
                            {(
                                [
                                    { key: 'technology', icon: Cpu, bar: 'bg-brand-blue' },
                                    { key: 'language', icon: Languages, bar: 'bg-status-teal' },
                                    { key: 'leadership', icon: Compass, bar: 'bg-accent-amber' },
                                ] as const
                            ).map(({ key, icon: Icon, bar }) => {
                                const stat = categoryProgress[key];
                                const pct = stat.total > 0 ? Math.round((stat.earned / stat.total) * 100) : 0;
                                const isFocus = nextMission?.category === key;

                                return (
                                    <div
                                        key={key}
                                        className={cn(
                                            'rounded-xl border p-4',
                                            isFocus
                                                ? 'border-accent-amber/60 bg-accent-amber-soft/60'
                                                : 'border-border-hairline bg-surface-bg',
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-2 text-sm font-medium text-brand-navy">
                                                <Icon
                                                    className="h-4 w-4 shrink-0 text-ink-muted"
                                                    strokeWidth={1.6}
                                                    aria-hidden="true"
                                                />
                                                {t.categories[key]}
                                            </span>
                                            <span className="font-mono text-xs font-medium text-brand-navy tabular-nums">
                                                {pct}%
                                            </span>
                                        </div>
                                        <div
                                            role="progressbar"
                                            aria-label={t.categories[key]}
                                            aria-valuenow={pct}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
                                        >
                                            <div
                                                data-progress-fill
                                                data-progress-value={pct}
                                                className={`h-full w-full origin-left rounded-full ${bar}`}
                                            />
                                        </div>
                                        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-ink-muted">
                                            <span className="font-mono tabular-nums">
                                                {stat.earned}/{stat.total} {t.passport.pillarStampsUnit}
                                            </span>
                                            {isFocus && (
                                                <span className="font-medium text-accent-amber-ink">
                                                    {t.passport.pillarFocusBadge}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        {nextMission ? (
                            <div className="flex h-full flex-col justify-between rounded-xl bg-brand-navy-solid p-6 text-white">
                                <div>
                                    <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-accent-amber uppercase">
                                        <BrandSymbol className="h-4 w-4" />
                                        {t.passport.nextMissionEyebrow}
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-flap-muted">
                                        {t.passport.nextMissionReason.replace(
                                            '{pillar}',
                                            t.categories[nextMission.category],
                                        )}
                                    </p>

                                    <div className="mt-4 flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-xs font-medium text-white">
                                            <span
                                                className={cn(
                                                    'h-1.5 w-1.5 rounded-full',
                                                    nextMission.category === 'technology'
                                                        ? 'bg-[#8FBEFF]'
                                                        : nextMission.category === 'language'
                                                          ? 'bg-[#6FD3C9]'
                                                          : 'bg-accent-amber',
                                                )}
                                                aria-hidden="true"
                                            />
                                            {t.categories[nextMission.category]}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-xs font-medium text-white">
                                            <Clock className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                                            {nextMission.estimated_minutes} {t.common.minutes}
                                        </span>
                                        <span className="inline-flex items-center rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-xs font-medium text-white">
                                            {t.difficulties[nextMission.difficulty]}
                                        </span>
                                    </div>

                                    <p className="mt-4 font-mono text-xs text-accent-amber">
                                        {nextMission.code} · +{nextMission.points} {t.common.points} ·{' '}
                                        {nextMission.verification_mode === 'instant'
                                            ? t.common.instantMode
                                            : t.common.reviewMode}
                                    </p>
                                    <h3 className="mt-1 font-display text-xl leading-snug font-semibold text-white">
                                        {pick(nextMission.title_id, nextMission.title_en)}
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-flap-muted">
                                        {pick(nextMission.summary_id, nextMission.summary_en)}
                                    </p>
                                </div>

                                <div className="mt-5">
                                    <Button asChild variant="amber" size="sm" className="w-full sm:w-auto">
                                        <Link href={`/missions/${nextMission.slug}`}>
                                            {t.passport.nextMissionCta}
                                            <ArrowRight
                                                className="h-4 w-4"
                                                strokeWidth={1.5}
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex h-full flex-col justify-center rounded-xl border border-status-success-border bg-status-success-soft p-6">
                                <CheckCircle2
                                    className="h-6 w-6 text-status-success-text"
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                                <h3 className="mt-3 font-display text-lg font-semibold text-brand-navy">
                                    {t.passport.allPillarsBalancedTitle}
                                </h3>
                                <p className="mt-1 text-sm leading-6 text-ink-muted">
                                    {t.passport.allPillarsBalancedDesc}
                                </p>
                            </div>
                        )}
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
                className="max-w-2xl"
            >
                <div className="impact-card-printable relative overflow-hidden rounded-2xl bg-brand-navy-solid text-white">
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 960 540"
                        preserveAspectRatio="none"
                        fill="none"
                        className="pointer-events-none absolute inset-0 h-full w-full text-[#7FA0D8] opacity-[0.14]"
                    >
                        {CARD_CONTOUR_PATHS.map((d) => (
                            <path key={d} d={d} stroke="currentColor" strokeWidth="1.2" />
                        ))}
                    </svg>

                    <div className="relative p-5 sm:p-6">
                        {/* Card Header */}
                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
                            <span className="inline-flex items-center gap-2 font-display text-base font-bold tracking-[-0.01em] text-white sm:text-lg">
                                <BrandSymbol className="h-4 w-4 text-accent-amber" />
                                {t.common.impactCardLabel}
                            </span>
                            <span className="font-mono text-xs font-semibold tracking-wide text-accent-amber sm:text-sm">
                                {user.explorer_code}
                            </span>
                        </div>

                        <div className="mt-3 border-t border-white/15" />

                        {/* Identity + Featured Stamp */}
                        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
                            <UserAvatar
                                name={user.name}
                                src={user.avatar_url}
                                size="lg"
                                className="h-20 w-20 rounded-xl border-2 border-white/85 sm:h-24 sm:w-24"
                                fallbackClassName="bg-white/10 text-xl font-semibold text-accent-amber"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="text-[9px] font-semibold tracking-[0.16em] text-flap-muted/80 uppercase">
                                    {t.passport.cardNameLabel}
                                </p>
                                <p className="mt-0.5 font-display text-xl leading-tight font-bold tracking-[-0.015em] text-white sm:text-2xl">
                                    {user.name}
                                </p>

                                <p className="mt-3 text-[9px] font-semibold tracking-[0.16em] text-flap-muted/80 uppercase">
                                    {t.passport.cardSchoolLabel}
                                </p>
                                <p className="mt-0.5 truncate text-xs font-medium text-white/90 sm:text-sm">
                                    {user.school_name || t.roles[user.role]}
                                </p>

                                <dl className="mt-3 grid grid-cols-2 gap-3">
                                    <div>
                                        <dt className="text-[9px] font-semibold tracking-[0.16em] text-flap-muted/80 uppercase">
                                            {t.passport.cardLevelLabel}
                                        </dt>
                                        <dd className="mt-0.5 truncate text-xs font-medium text-white/90 sm:text-sm">
                                            {tierLabel}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-[9px] font-semibold tracking-[0.16em] text-flap-muted/80 uppercase">
                                            {t.auth.country}
                                        </dt>
                                        <dd className="mt-0.5 truncate text-xs font-medium text-white/90 sm:text-sm">
                                            {countryLabel(user.country_code, t.common.countryNames)}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            {featuredStamp && (
                                <div
                                    className={cn(
                                        'mx-auto flex h-28 w-28 shrink-0 -rotate-2 flex-col items-center justify-center rounded-full border-2 border-dashed p-1.5 text-center sm:mx-0 sm:h-32 sm:w-32',
                                        featuredStampTone,
                                    )}
                                >
                                    <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-current/50 px-2 text-center">
                                        <span className="font-mono text-[8px] font-semibold tracking-[0.18em] uppercase opacity-80 sm:text-[9px]">
                                            {featuredStampIsGold ? t.common.verifiedGoldShort : 'ACTERRA'}
                                        </span>
                                        <span className="mt-0.5 flex flex-col font-display text-xs leading-[1.05] font-bold tracking-tight uppercase sm:text-sm">
                                            {featuredStampParts.map((part, idx) => (
                                                <span key={`${part}-${idx}`}>{part}</span>
                                            ))}
                                        </span>
                                        <span className="mt-1 font-mono text-[8px] tracking-wide tabular-nums uppercase sm:text-[9px]">
                                            {featuredStampDate}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-4 border-t border-white/15" />

                        {/* Stats */}
                        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                            <div>
                                <div className="font-mono text-2xl leading-none font-semibold text-accent-amber tabular-nums sm:text-3xl">
                                    {user.total_points}
                                </div>
                                <div className="mt-1.5 text-[11px] text-flap-muted sm:text-xs">{t.common.points}</div>
                            </div>
                            <div>
                                <div className="font-mono text-2xl leading-none font-semibold text-white tabular-nums sm:text-3xl">
                                    {stamps.length}
                                </div>
                                <div className="mt-1.5 text-[11px] text-flap-muted sm:text-xs">{t.common.stamps}</div>
                            </div>
                            <div>
                                <div
                                    className={cn(
                                        'font-mono text-2xl leading-none font-semibold tabular-nums sm:text-3xl',
                                        goldCount > 0 ? 'text-status-live' : 'text-flap-muted/50',
                                    )}
                                >
                                    {goldCount}
                                </div>
                                <div className="mt-1.5 text-[11px] text-flap-muted sm:text-xs">{t.common.goldShort}</div>
                            </div>
                        </div>

                        {/* Tier Progress */}
                        <div className="mt-4">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[11px] sm:text-xs">
                                <span className="text-flap-muted">
                                    {nextTier ? t.passport.nextLevelLabel : t.passport.maxTierReached}
                                </span>
                                <span className="font-mono font-semibold text-accent-amber tabular-nums">
                                    {nextTier
                                        ? `${user.total_points} / ${nextTier.minPoints} ${t.common.points}`
                                        : `${user.total_points} ${t.common.points}`}
                                </span>
                            </div>
                            <div
                                role="progressbar"
                                aria-label={nextTier ? t.passport.nextLevelLabel : t.passport.maxTierReached}
                                aria-valuemin={0}
                                aria-valuemax={nextTier ? nextTier.minPoints : Math.max(user.total_points, 1)}
                                aria-valuenow={
                                    nextTier ? Math.min(user.total_points, nextTier.minPoints) : user.total_points
                                }
                                className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10"
                            >
                                <div
                                    className="h-full rounded-full bg-accent-amber"
                                    style={{ width: `${tierProgress}%` }}
                                />
                            </div>
                        </div>

                        <div className="mt-4 border-t border-white/15" />

                        {/* QR + MRZ */}
                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                            <div className="w-fit shrink-0 rounded-lg bg-white p-2">
                                <QRCode
                                    value={passportQrValue}
                                    size={80}
                                    bgColor="#FFFFFF"
                                    fgColor="#10264C"
                                    title={`${t.common.impactCardLabel} ${user.explorer_code}`}
                                    style={{ display: 'block', height: 'auto', maxWidth: '100%', width: 80 }}
                                />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1 font-mono text-[10px] leading-relaxed tracking-[0.12em] break-all text-flap-muted sm:text-[11px]">
                                <div>{mrzLine1}</div>
                                <div>{mrzLine2}</div>
                            </div>
                        </div>

                        <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                            {passportIsPublic ? (
                                <>
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-status-live">
                                        <ShieldCheck
                                            className="h-3.5 w-3.5 shrink-0"
                                            strokeWidth={1.6}
                                            aria-hidden="true"
                                        />
                                        {t.passport.publicPassportActive}
                                    </span>
                                    <span className="font-mono text-[10px] break-all text-flap-muted">
                                        {passportQrPath}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <span className="text-[11px] leading-snug text-flap-muted">
                                        {t.passport.publicPassportOffHint}
                                    </span>
                                    <Link
                                        href="/profile"
                                        onClick={() => setSummaryOpen(false)}
                                        className="text-[11px] font-medium text-accent-amber hover:underline"
                                    >
                                        {t.passport.openPrivacySettings}
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <div className="no-print mt-4 flex flex-wrap justify-end gap-2">
                    {passportIsPublic && (
                        <Button type="button" variant="outline" size="sm" onClick={copyPublicPassportLink}>
                            {linkCopied ? (
                                <Check className="h-4 w-4 text-status-success-text" strokeWidth={1.6} aria-hidden="true" />
                            ) : (
                                <Link2 className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                            )}
                            {linkCopied ? t.passport.copyLinkCopied : t.passport.copyPublicLink}
                        </Button>
                    )}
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
