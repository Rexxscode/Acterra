import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Award, Check, CheckCircle2, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { useRef, useState } from 'react';
import { BrandSymbol } from '@/components/brand/Logo';
import { InkStamp } from '@/components/passport/InkStamp';
import { Button } from '@/components/ui/Button';
import { CategoryBadge, countryLabel } from '@/components/ui/CategoryBadge';
import { CountUp } from '@/components/ui/CountUp';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { GSAP_EASE, gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import type { MissionCategory, PassportStamp, SharedProps } from '@/types/models';

interface PublicExplorer {
    id: number;
    name: string;
    school_name: string;
    city: string;
    country_code: string;
    explorer_code: string;
    avatar_url: string | null;
    total_points: number;
    stamps_count: number;
    gold_count: number;
}

interface PublicPassportProps {
    explorer: PublicExplorer;
    stamps: PassportStamp[];
    categoryProgress: Record<MissionCategory, { earned: number; total: number }>;
    team: { name: string; slug: string; total_points: number } | null;
}

const STAMP_TILTS = ['-rotate-6', 'rotate-3', '-rotate-2', 'rotate-4', '-rotate-3', 'rotate-2'];

export default function PublicPassport({ explorer, stamps, categoryProgress, team }: PublicPassportProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, locale, pick } = useT();
    const [activeCategory, setActiveCategory] = useState<'all' | MissionCategory>('all');
    const [friendBusy, setFriendBusy] = useState(false);
    const [friendRequested, setFriendRequested] = useState(false);
    const pageRef = useRef<HTMLDivElement>(null);
    const firstStampRender = useRef(true);
    const canAddFriend = Boolean(auth.user) && auth.user?.id !== explorer.id;

    const sendFriendRequest = () => {
        setFriendBusy(true);
        router.post(
            '/friends',
            { user_id: explorer.id },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setFriendRequested(true),
                onFinish: () => setFriendBusy(false),
            },
        );
    };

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

    const tiers = [
        { key: 'explorer', label: t.passport.tierExplorer, minPoints: 0 },
        { key: 'navigator', label: t.passport.tierNavigator, minPoints: 350 },
        { key: 'captain', label: t.passport.tierCaptain, minPoints: 800 },
    ] as const;
    const currentTierIndex = explorer.total_points >= 800 ? 2 : explorer.total_points >= 350 ? 1 : 0;
    const tierLabel = tiers[currentTierIndex].label;
    const totalMissions = (['technology', 'language', 'leadership'] as MissionCategory[]).reduce(
        (sum, category) => sum + categoryProgress[category].total,
        0,
    );
    const visibleStamps = activeCategory === 'all' ? stamps : stamps.filter((stamp) => stamp.category === activeCategory);
    const dateLocale = locale === 'en' ? 'en-GB' : 'id-ID';

    return (
        <AppLayout>
            <Head title={`${explorer.name} · ${t.passportPublic.title}`} />

            <div ref={pageRef} className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
                <header data-reveal="up" className="max-w-3xl">
                    <p className="inline-flex items-center gap-2 rounded-full border border-status-success-border bg-status-success-soft px-3 py-1 text-xs font-medium text-status-success-text">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        {t.passportPublic.eyebrow}
                    </p>
                    <h1 className="mt-3 font-display text-3xl font-medium tracking-[-0.015em] text-brand-navy">
                        {t.passportPublic.title}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">{t.passportPublic.subtitle}</p>
                </header>

                <section
                    data-reveal="up"
                    data-reveal-delay="60"
                    aria-label={t.passportPublic.bookletLabel}
                    className="mt-6 grid overflow-hidden rounded-2xl border border-brand-navy/15 bg-surface-card lg:grid-cols-12"
                >
                    {/* Left Page: Public Identity & Verified Progress */}
                    <div className="border-b border-border-hairline bg-surface-card lg:col-span-5 lg:border-r lg:border-b-0">
                        <div className="flex items-center justify-between bg-brand-navy-solid px-6 py-4 text-white">
                            <span className="font-display text-xs font-medium text-flap-text">
                                {t.passport.passportHeader}
                            </span>
                            <BrandSymbol className="h-5 w-5 text-accent-amber" title="Acterra" />
                        </div>

                        <div className="p-6">
                            <div className="flex items-center gap-4">
                                <UserAvatar
                                    name={explorer.name}
                                    src={explorer.avatar_url}
                                    size="lg"
                                    className="h-16 w-16 rounded-xl"
                                    fallbackClassName="font-display text-xl font-medium text-accent-amber"
                                />
                                <div className="min-w-0">
                                    <h2 className="truncate font-display text-xl font-medium text-brand-navy">
                                        {explorer.name}
                                    </h2>
                                    <p className="truncate text-sm text-ink-muted">
                                        {explorer.school_name || '-'} ·{' '}
                                        {countryLabel(explorer.country_code, t.common.countryNames)}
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
                                        {explorer.explorer_code}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-ink-muted">{t.passport.totalPoints}</dt>
                                    <dd className="mt-1 font-mono text-lg font-medium text-brand-blue tabular-nums">
                                        <CountUp value={explorer.total_points} /> {t.common.points}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-ink-muted">{t.passport.stampsCollected}</dt>
                                    <dd className="mt-1 font-mono text-sm font-medium text-brand-navy tabular-nums">
                                        <CountUp value={explorer.stamps_count} />{' '}
                                        <span className="font-sans text-xs font-normal text-ink-muted">
                                            {t.passportPublic.ofTotalMissions.replace(
                                                '{total}',
                                                String(totalMissions),
                                            )}
                                        </span>
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-ink-muted">{t.passportPublic.teamLabel}</dt>
                                    <dd className="mt-1 text-sm font-medium text-brand-navy">
                                        {team ? (
                                            <Link
                                                href={`/teams/${team.slug}`}
                                                className="inline-flex min-h-9 items-center gap-1.5 text-brand-blue hover:underline"
                                            >
                                                <Users
                                                    className="h-4 w-4 shrink-0 text-ink-muted"
                                                    strokeWidth={1.5}
                                                    aria-hidden="true"
                                                />
                                                <span className="truncate">{team.name}</span>
                                            </Link>
                                        ) : (
                                            <span className="inline-flex min-h-9 items-center text-xs text-ink-muted">
                                                -
                                            </span>
                                        )}
                                    </dd>
                                </div>
                            </dl>

                            <div className="mt-2 flex flex-wrap gap-2 border-t border-border-hairline pt-4">
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-accent-amber/40 bg-accent-amber-soft px-2.5 py-1.5 font-mono text-xs font-medium text-accent-amber-ink tabular-nums">
                                    <Award className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                                    {explorer.gold_count} {t.passportPublic.verifiedGoldCount}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-hairline bg-surface-bg px-2.5 py-1.5 font-mono text-xs font-medium text-brand-navy tabular-nums">
                                    <CheckCircle2
                                        className="h-3.5 w-3.5 shrink-0 text-status-success-text"
                                        strokeWidth={1.5}
                                        aria-hidden="true"
                                    />
                                    {Math.max(0, explorer.stamps_count - explorer.gold_count)}{' '}
                                    {t.passportPublic.standardCount}
                                </span>
                            </div>

                            {canAddFriend && (
                                <div className="mt-4">
                                    <Button
                                        type="button"
                                        variant={friendRequested ? 'outline' : 'primary'}
                                        size="sm"
                                        disabled={friendBusy || friendRequested}
                                        onClick={sendFriendRequest}
                                        className="w-full"
                                    >
                                        {friendRequested ? (
                                            <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        ) : (
                                            <UserPlus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        )}
                                        {friendRequested
                                            ? t.friends.relationshipPendingOut
                                            : t.friends.addFriend}
                                    </Button>
                                </div>
                            )}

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
                        </div>
                    </div>

                    {/* Right Page: Verified Stamp Gallery */}
                    <div className="bg-surface-bg/35 p-6 lg:col-span-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="font-display text-lg font-medium text-brand-navy">
                                {t.passportPublic.stampsTitle}
                            </h2>
                            {stamps.length > 0 && (
                                <div
                                    className="flex flex-wrap gap-2"
                                    role="tablist"
                                    aria-label={t.passportPublic.stampFilterLabel}
                                >
                                    {(['all', 'technology', 'language', 'leadership'] as const).map((tab) => (
                                        <button
                                            key={tab}
                                            id={`public-passport-tab-${tab}`}
                                            type="button"
                                            role="tab"
                                            aria-selected={activeCategory === tab}
                                            aria-controls="public-passport-stamps-panel"
                                            onClick={() => setActiveCategory(tab)}
                                            className={cn(
                                                'min-h-11 cursor-pointer rounded-lg px-3 text-xs font-medium transition-colors duration-150 md:min-h-9',
                                                activeCategory === tab
                                                    ? 'bg-brand-navy-solid text-white'
                                                    : 'border border-border-hairline bg-surface-card text-ink-muted hover:bg-secondary hover:text-brand-navy',
                                            )}
                                        >
                                            {tab === 'all' ? t.common.all : t.categories[tab]}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {stamps.length === 0 ? (
                            <p className="mt-6 rounded-xl border border-dashed border-border-hairline bg-surface-card px-4 py-8 text-center text-sm text-ink-muted">
                                {t.passportPublic.stampsEmpty}
                            </p>
                        ) : (
                            <div
                                key={activeCategory}
                                id="public-passport-stamps-panel"
                                role="tabpanel"
                                aria-labelledby={`public-passport-tab-${activeCategory}`}
                                className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border-hairline bg-border-hairline/70 sm:grid-cols-3"
                            >
                                {visibleStamps.map((stamp, idx) => (
                                    <Link
                                        key={stamp.id}
                                        href={`/missions/${stamp.mission_slug}`}
                                        data-stamp-item
                                        data-reveal="zoom"
                                        data-reveal-delay={Math.min((idx % 6) * 40, 160)}
                                        className="group flex flex-col items-center justify-between bg-surface-card px-3 py-5 text-center transition-colors duration-150 hover:bg-info-soft/45"
                                    >
                                        <InkStamp
                                            stampCode={stamp.stamp_code}
                                            category={stamp.category}
                                            verificationBadge={stamp.verification_badge}
                                            awardedAt={stamp.awarded_at}
                                            size="sm"
                                            tiltClass={`${STAMP_TILTS[idx % STAMP_TILTS.length]} group-hover:rotate-0`}
                                        />
                                        <p className="mt-3 text-xs leading-snug font-medium text-brand-navy">
                                            {pick(stamp.mission_title_id, stamp.mission_title_en)}
                                        </p>
                                        <div className="mt-2 flex flex-col items-center gap-1">
                                            <CategoryBadge category={stamp.category} />
                                            <span className="font-mono text-xs text-ink-muted tabular-nums">
                                                {new Date(stamp.awarded_at).toLocaleDateString(dateLocale, {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}{' '}
                                                · +{stamp.points_awarded} {t.common.points}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}

                        <p className="mt-5 flex items-start gap-2 rounded-xl border border-border-hairline bg-surface-card px-4 py-3 text-xs leading-5 text-ink-muted">
                            <ShieldCheck
                                className="mt-0.5 h-4 w-4 shrink-0 text-status-success-text"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                            {t.passportPublic.privacyNote}
                        </p>
                    </div>
                </section>

                {/* Public CTA */}
                <section
                    data-reveal="up"
                    className="mt-8 flex flex-col justify-between gap-4 rounded-xl border border-border-hairline bg-brand-navy-solid p-6 text-white sm:flex-row sm:items-center"
                >
                    <div className="max-w-xl">
                        <p className="inline-flex items-center gap-2 font-display text-base font-medium text-accent-amber">
                            <BrandSymbol className="h-4 w-4" />
                            {t.passportPublic.ctaTitle}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-flap-muted">{t.passportPublic.ctaDesc}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                        {auth.user ? (
                            <Button asChild variant="amber" size="sm">
                                <Link href="/passport">
                                    {t.passportPublic.ctaMyPassport}
                                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                </Link>
                            </Button>
                        ) : (
                            <>
                                <Button asChild variant="amber" size="sm">
                                    <Link href="/register">{t.passportPublic.ctaRegister}</Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
                                >
                                    <Link href="/missions">{t.passportPublic.ctaExplore}</Link>
                                </Button>
                            </>
                        )}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
