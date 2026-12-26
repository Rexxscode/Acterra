import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    ArrowRight,
    BookOpenCheck,
    Compass,
    Cpu,
    Languages,
    Lightbulb,
    Volume2,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { MissionTicketCard } from '@/components/missions/MissionTicketCard';
import { Button } from '@/components/ui/Button';
import { CountUp } from '@/components/ui/CountUp';
import { SplitText } from '@/components/ui/SplitText';
import { useSpeech } from '@/hooks/useSpeech';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { GSAP_EASE, gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import type { Mission, MissionCategory, PhraseCard, SharedProps } from '@/types/models';

interface HomeProps {
    stats: {
        explorers: number;
        stamps: number;
        teams: number;
        countries: number;
    };
    pillarCounts?: Record<MissionCategory, number>;
    featuredMissions: Mission[];
    dailyPhrase: PhraseCard | null;
}

export default function Home({ stats, pillarCounts, featuredMissions, dailyPhrase }: HomeProps) {
    const { auth, demo_accounts } = usePage<SharedProps>().props;
    const { t, pick } = useT();
    const { speak, speakingKey, isSupported } = useSpeech();
    const [startingDemo, setStartingDemo] = useState(false);
    const heroRef = useRef<HTMLElement>(null);
    const telemetryRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const hero = heroRef.current;
            if (!hero) return;

            const image = hero.querySelector<HTMLElement>('[data-hero-image]');
            const picture = hero.querySelector<HTMLElement>('[data-hero-scene]');
            const cta = hero.querySelector<HTMLElement>('[data-hero-cta]');

            if (prefersReducedMotion()) {
                gsap.set([image, picture, cta].filter(Boolean) as Element[], { clearProps: 'all' });
                return;
            }

            const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.out } });
            if (image) {
                tl.fromTo(
                    image,
                    { autoAlpha: 0 },
                    { autoAlpha: 1, duration: 0.62, clearProps: 'opacity,visibility' },
                    0.08,
                );
            }
            if (cta) {
                tl.fromTo(
                    cta,
                    { autoAlpha: 0, y: 8 },
                    {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.38,
                        clearProps: 'transform,opacity,visibility',
                    },
                    0.58,
                );
            }
            if (picture) {
                gsap.to(picture, {
                    scale: 1.05,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: hero,
                        start: 'top top',
                        end: 'bottom top',
                        scrub: true,
                    },
                });
            }
        },
        { scope: heroRef },
    );

    useGSAP(
        () => {
            const board = telemetryRef.current;
            if (!board || prefersReducedMotion()) return;

            const tiles = gsap.utils.toArray<HTMLElement>('[data-flap-tile]', board);
            if (tiles.length === 0) return;

            gsap.set(tiles, { transformPerspective: 360, transformOrigin: 'center top' });
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: board,
                    start: 'top 85%',
                    once: true,
                },
            });
            tiles.forEach((tile, idx) => {
                tl.to(
                    tile,
                    {
                        keyframes: [
                            { rotationX: -44, opacity: 0.84, duration: 0.1, ease: 'power1.in' },
                            { rotationX: 0, opacity: 1, duration: 0.18, ease: 'power3.out' },
                        ],
                    },
                    idx * 0.045,
                );
            });
        },
        { scope: telemetryRef },
    );

    const telemetry = [
        { label: t.home.statExplorers, value: stats.explorers },
        { label: t.home.statStamps, value: stats.stamps },
        { label: t.home.statTeams, value: stats.teams },
        { label: t.home.statCountries, value: stats.countries },
    ];

    const pillars = [
        {
            key: 'technology' as const,
            routeCode: 'ACT-TECH',
            icon: Cpu,
            dotClass: 'bg-brand-blue',
            title: t.categories.technology,
            desc: t.home.pillarTechDesc,
            cta: t.home.pillarTechCta,
            count: pillarCounts?.technology ?? 4,
            href: '/missions?category=technology',
        },
        {
            key: 'language' as const,
            routeCode: 'ACT-LANG',
            icon: Languages,
            dotClass: 'bg-status-teal',
            title: t.categories.language,
            desc: t.home.pillarLangDesc,
            cta: t.home.pillarLangCta,
            count: pillarCounts?.language ?? 4,
            href: '/missions?category=language',
        },
        {
            key: 'leadership' as const,
            routeCode: 'ACT-LEAD',
            icon: Compass,
            dotClass: 'bg-accent-amber',
            title: t.categories.leadership,
            desc: t.home.pillarLeadDesc,
            cta: t.home.pillarLeadCta,
            count: pillarCounts?.leadership ?? 4,
            href: '/missions?category=leadership',
        },
    ];

    const journeySteps = [
        { step: '01', title: t.home.step1Title, desc: t.home.step1Desc },
        { step: '02', title: t.home.step2Title, desc: t.home.step2Desc },
        { step: '03', title: t.home.step3Title, desc: t.home.step3Desc },
        { step: '04', title: t.home.step4Title, desc: t.home.step4Desc },
        { step: '05', title: t.home.step5Title, desc: t.home.step5Desc },
    ];

    const handleQuickDemo = () => {
        if (demo_accounts.length === 0) return;
        setStartingDemo(true);
        router.post(
            '/demo-login/explorer_id',
            {},
            {
                onFinish: () => setStartingDemo(false),
            },
        );
    };

    return (
        <AppLayout>
            <Head title={t.home.title} />

            {/* Scene Hero (unslop Pass 6 & 8: editorial passport scene + calm text space + rising split-flap bar) */}
            <section ref={heroRef} className="relative overflow-hidden border-b border-border-hairline bg-surface-bg">
                {/* Full-bleed background scene softly blended into #F4F6FA */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    <picture
                        data-hero-scene
                        className="absolute inset-y-0 right-0 block h-full w-[80%] sm:w-[72%] md:inset-0 md:w-full"
                    >
                        <source srcSet="/images/hero-expedition-3d.webp" type="image/webp" />
                        <img
                            data-hero-image
                            src="/images/hero-expedition-3d.jpg"
                            alt=""
                            width={2816}
                            height={1536}
                            fetchPriority="high"
                            className="h-full w-full object-cover object-right select-none md:object-[right_top]"
                        />
                    </picture>
                    <div className="absolute inset-0 bg-gradient-to-r from-surface-bg via-surface-bg/90 to-surface-bg/50 md:hidden" />
                    <div className="absolute inset-0 hidden bg-gradient-to-r from-surface-bg via-surface-bg/85 via-55% to-transparent md:block" />
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-surface-bg to-transparent md:h-32" />
                </div>

                <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-24">
                    <div className="max-w-3xl">
                        <SplitText
                            as="h1"
                            text={t.home.headline}
                            by="char"
                            stagger={0.016}
                            duration={0.62}
                            className="font-display text-3xl leading-[1.08] font-medium tracking-[-0.02em] text-brand-navy sm:text-5xl lg:text-[50px]"
                        />
                        <SplitText
                            as="p"
                            text={t.home.subheadline}
                            by="word"
                            delay={0.28}
                            stagger={0.024}
                            duration={0.55}
                            className="mt-5 max-w-[34rem] text-base leading-7 text-ink-body sm:text-lg"
                        />

                        <div data-hero-cta className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                            {auth.user ? (
                                <>
                                    <Button asChild size="lg" variant="primary" className="w-full sm:w-auto">
                                        <Link href="/missions">
                                            {t.home.ctaExplore}
                                            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                                        <Link href="/passport">
                                            <BookOpenCheck className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                            {t.nav.passport}
                                        </Link>
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button asChild size="lg" variant="primary" className="w-full sm:w-auto">
                                        <Link href="/register">
                                            {t.home.ctaPrimary}
                                            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    {demo_accounts.length > 0 && (
                                        <Button
                                            type="button"
                                            size="lg"
                                            variant="outline"
                                            disabled={startingDemo}
                                            onClick={handleQuickDemo}
                                            className="w-full sm:w-auto"
                                        >
                                            <ArrowLeftRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                            {startingDemo ? t.common.processing : t.home.ctaDemo}
                                        </Button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                </div>
            </section>

            {/* Live Hinged Split-Flap Telemetry Section (separated from opening hero for 3-second clarity) */}
            <section ref={telemetryRef} className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
                <div
                    data-reveal="up"
                    className="overflow-hidden rounded-2xl border border-brand-navy bg-flap-bg text-flap-text"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3">
                        <div className="flex items-center gap-3">
                            <h2 className="font-display text-sm font-medium text-white">
                                {t.home.liveBoardTitle}
                            </h2>
                            <span className="rounded-md bg-flap-tile px-2 py-0.5 text-xs font-medium text-accent-amber">
                                {t.home.cohortBadge}
                            </span>
                        </div>
                        <span className="font-mono text-xs text-flap-muted">ID · JP · MY · SG · AU · PH</span>
                    </div>

                    <div className="grid grid-cols-2 gap-px bg-white/10 lg:grid-cols-4">
                        {telemetry.map((item, idx) => (
                            <div key={item.label} className="bg-flap-bg px-5 py-4">
                                <div
                                    data-flap-tile
                                    className="flap-tile inline-flex rounded-md bg-flap-tile px-3 py-1 font-mono text-2xl font-medium text-white tabular-nums sm:text-3xl"
                                >
                                    <CountUp value={item.value} delay={0.12 + idx * 0.06} />
                                </div>
                                <p className="mt-2 text-xs text-flap-muted">{item.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Three Student Impact Pillars — Asymmetric Split Route Directory */}
            <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                    <div data-reveal="right" className="lg:col-span-4">
                        <h2 className="font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy sm:text-3xl">
                            {t.home.pillarsTitle}
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-ink-muted sm:text-base">{t.home.pillarsDesc}</p>
                    </div>

                    <div className="lg:col-span-8">
                        {pillars.map((pillar, idx) => {
                            const Icon = pillar.icon;
                            return (
                                <Link
                                    key={pillar.key}
                                    href={pillar.href}
                                    data-reveal="left"
                                    data-reveal-delay={idx * 80}
                                    className="group flex flex-col justify-between gap-4 border-b border-border-hairline py-6 first:pt-0 sm:flex-row sm:items-center"
                                >
                                    <div className="flex items-start gap-4">
                                        <span className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-brand-navy">
                                            <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        </span>
                                        <div>
                                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                                <span className="font-mono text-[11px] tracking-[0.08em] text-ink-muted">
                                                    {pillar.routeCode}
                                                </span>
                                                <span
                                                    className={`h-2 w-2 shrink-0 self-center rounded-full ${pillar.dotClass}`}
                                                    aria-hidden="true"
                                                />
                                                <h3 className="font-display text-lg font-semibold text-brand-navy group-hover:text-brand-blue">
                                                    {pillar.title}
                                                </h3>
                                                <span className="font-mono text-xs text-ink-muted tabular-nums">
                                                    {pillar.count} {t.home.missionsCountSuffix}
                                                </span>
                                            </div>
                                            <p className="mt-2 max-w-lg text-sm leading-6 text-ink-muted">
                                                {pillar.desc}
                                            </p>
                                        </div>
                                    </div>

                                    <span className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-brand-blue group-hover:underline">
                                        {pillar.cta}
                                        <ArrowRight
                                            className="h-4 w-4 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                                            strokeWidth={1.5}
                                            aria-hidden="true"
                                        />
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Featured Missions (Boarding Pass Ticket Cards) */}
            <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <div data-reveal="up" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy sm:text-3xl">
                            {t.home.featuredTitle}
                        </h2>
                        <p className="mt-2 text-sm text-ink-muted">{t.home.featuredSubtitle}</p>
                    </div>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/missions">
                            {t.home.viewAllMissions}
                            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        </Link>
                    </Button>
                </div>

                <div className="mt-6 flex flex-col gap-4">
                    {featuredMissions.map((mission, idx) => (
                        <div key={mission.id} data-reveal="up" data-reveal-delay={Math.min(idx * 80, 240)}>
                            <MissionTicketCard mission={mission} />
                        </div>
                    ))}
                </div>
            </section>

            {/* Daily Phrase & Culture Tip Preview */}
            {dailyPhrase && (
                <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                    <div
                        data-reveal="zoom"
                        className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8"
                    >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-brand-navy">
                                    <Languages className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                </span>
                                <h2 className="font-display text-xl font-medium text-brand-navy">
                                    {t.home.dailyPhraseTitle}
                                </h2>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/language-hub">
                                    {t.home.openLanguageHub}
                                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                </Link>
                            </Button>
                        </div>

                        <div className="mt-6 grid gap-6 border-t border-border-hairline pt-6 lg:grid-cols-12">
                            <div className="lg:col-span-7">
                                <p className="text-lg font-medium text-brand-navy">“{dailyPhrase.phrase_id}”</p>
                                <p className="mt-2 text-base text-brand-blue">“{dailyPhrase.phrase_en}”</p>
                                <p className="mt-2 text-xs text-ink-muted">/{dailyPhrase.pronunciation_hint}/</p>

                                {isSupported && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => speak(dailyPhrase.phrase_en, 'en-US', 'home-en')}
                                        >
                                            <Volume2 className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                            {speakingKey === 'home-en' ? '...' : t.languageHub.listenEn}
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => speak(dailyPhrase.phrase_id, 'id-ID', 'home-id')}
                                        >
                                            <Volume2 className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                            {speakingKey === 'home-id' ? '...' : t.languageHub.listenId}
                                        </Button>
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-border-hairline pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                                <div className="inline-flex items-center gap-2 text-xs font-medium text-accent-amber-ink">
                                    <Lightbulb className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                    {t.languageHub.cultureTipLabel}
                                </div>
                                <p className="mt-2 text-sm leading-6 text-ink-body">
                                    {pick(dailyPhrase.culture_tip_id, dailyPhrase.culture_tip_en)}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* 5-Step Connected Expedition Itinerary (no decorative 01/02 ordinals) */}
            <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <h2
                    data-reveal="up"
                    className="font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy"
                >
                    {t.home.howItWorksTitle}
                </h2>
                <ol className="mt-6 grid divide-y divide-border-hairline overflow-hidden rounded-xl border border-border-hairline bg-surface-card lg:grid-cols-5 lg:divide-x lg:divide-y-0">
                    {journeySteps.map((item, idx) => (
                        <li key={item.step} data-reveal="up" data-reveal-delay={Math.min(idx * 60, 240)} className="p-5">
                            <h3 className="font-display text-base font-semibold text-brand-navy">{item.title}</h3>
                            <p className="mt-2 text-xs leading-5 text-ink-muted">{item.desc}</p>
                        </li>
                    ))}
                </ol>
            </section>
        </AppLayout>
    );
}
