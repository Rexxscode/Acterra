import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    ArrowRight,
    BookOpenCheck,
    CheckCircle2,
    Compass,
    Cpu,
    Globe2,
    Languages,
    Lightbulb,
    ShieldCheck,
    TrendingUp,
    Users,
    Volume2,
    WifiOff,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { HeroFloatingScene } from '@/components/home/HeroFloatingScene';
import { MissionTicketCard } from '@/components/missions/MissionTicketCard';
import { Button } from '@/components/ui/Button';
import { CountUp } from '@/components/ui/CountUp';
import { SplitText } from '@/components/ui/SplitText';
import { useSpeech } from '@/hooks/useSpeech';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { startAuthFlight } from '@/lib/authFlightTransition';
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

            const cta = hero.querySelector<HTMLElement>('[data-hero-cta]');

            if (prefersReducedMotion()) {
                if (cta) {
                    gsap.set(cta, { clearProps: 'all' });
                }
                return;
            }

            if (cta) {
                gsap.fromTo(
                    cta,
                    { autoAlpha: 0, y: 8 },
                    {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.38,
                        delay: 0.58,
                        ease: GSAP_EASE.out,
                        clearProps: 'transform,opacity,visibility',
                    },
                );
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

    const aboutPrinciples = [
        { code: '01', icon: ShieldCheck, title: t.about.p1Title, desc: t.about.p1Desc },
        { code: '02', icon: CheckCircle2, title: t.about.p2Title, desc: t.about.p2Desc },
        { code: '03', icon: TrendingUp, title: t.about.p3Title, desc: t.about.p3Desc },
        { code: '04', icon: Globe2, title: t.about.p4Title, desc: t.about.p4Desc },
        { code: '05', icon: WifiOff, title: t.about.p5Title, desc: t.about.p5Desc },
    ];

    const yenPoints = [
        { icon: Languages, title: t.about.yenPoint1Title, desc: t.about.yenPoint1Desc },
        { icon: Users, title: t.about.yenPoint2Title, desc: t.about.yenPoint2Desc },
        { icon: ShieldCheck, title: t.about.yenPoint3Title, desc: t.about.yenPoint3Desc },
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

            {/* Scene Hero (calm text space over the cloud sky + rising split-flap bar) */}
            <section ref={heroRef} className="relative overflow-hidden border-b border-border-hairline">
                <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-6 lg:py-24">
                    <div className="max-w-3xl lg:col-span-7">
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
                                        <Link
                                            href="/register"
                                            onClick={(event) => startAuthFlight('/register', 'to-register', event)}
                                        >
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

                    <div className="hidden lg:col-span-5 lg:block">
                        <HeroFloatingScene />
                    </div>
                </div>
            </section>

            {/* Live Hinged Split-Flap Telemetry Section (separated from opening hero for 3-second clarity) */}
            <section ref={telemetryRef} className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
                <div
                    data-reveal="up"
                    className="overflow-hidden rounded-2xl border border-brand-navy-solid bg-flap-bg text-flap-text"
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
            <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <div className="grid gap-6 rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8 lg:grid-cols-12 lg:items-start lg:gap-8">
                    <div data-reveal="right" className="lg:col-span-4">
                        <h2 className="font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy sm:text-3xl">
                            {t.home.pillarsTitle}
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-ink-muted sm:text-base">{t.home.pillarsDesc}</p>
                    </div>

                    <div className="border-t border-border-hairline pt-6 lg:col-span-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                        {pillars.map((pillar, idx) => {
                            const Icon = pillar.icon;
                            return (
                                <Link
                                    key={pillar.key}
                                    href={pillar.href}
                                    data-reveal="left"
                                    data-reveal-delay={idx * 80}
                                    className="group flex flex-col justify-between gap-4 border-b border-border-hairline py-6 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center"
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

            {/* About ACTERRA */}
            <section
                id="tentang"
                aria-labelledby="about-heading"
                className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 sm:px-6"
            >
                <div data-reveal="up" className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-10">
                    <h2
                        id="about-heading"
                        className="max-w-3xl font-display text-2xl leading-tight font-medium tracking-[-0.015em] text-brand-navy sm:text-3xl"
                    >
                        {t.about.headline}
                    </h2>
                    <p className="mt-4 max-w-xl text-sm leading-7 text-ink-body sm:text-base">{t.about.intro}</p>

                    <div className="mt-8 border-t border-border-hairline pt-8">
                        <h3 className="font-display text-xl font-medium text-brand-navy">{t.about.principlesTitle}</h3>
                        <ol className="mt-5 divide-y divide-border-hairline border-y border-border-hairline">
                            {aboutPrinciples.map((item, idx) => {
                                const Icon = item.icon;
                                return (
                                    <li
                                        key={item.title}
                                        data-reveal="up"
                                        data-reveal-delay={Math.min(idx * 60, 240)}
                                        className="flex items-start gap-4 py-4"
                                    >
                                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-brand-navy">
                                            <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        </span>
                                        <div className="min-w-0">
                                            <div className="flex items-baseline gap-2">
                                                <span className="font-mono text-xs text-ink-muted tabular-nums">
                                                    {item.code}
                                                </span>
                                                <h4 className="font-display text-base font-semibold text-brand-navy">
                                                    {item.title}
                                                </h4>
                                            </div>
                                            <p className="mt-1 max-w-prose text-sm leading-6 text-ink-muted">
                                                {item.desc}
                                            </p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>

                    <div data-reveal="up" className="mt-8 pt-2">
                        <h3 className="font-display text-xl font-medium text-brand-navy">{t.about.rulesTitle}</h3>
                        <ul className="mt-4 max-w-prose space-y-3 text-sm leading-relaxed text-ink-body">
                            <li className="flex items-start gap-2.5">
                                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-status-success-fill" />
                                <span>{t.about.ruleBeginner}</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-blue" />
                                <span>{t.about.ruleIntermediate}</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent-amber" />
                                <span>{t.about.ruleAdvanced}</span>
                            </li>
                        </ul>
                    </div>

                    <div
                        id="tentang-yen"
                        data-reveal="up"
                        className="mt-8 scroll-mt-24 border-t border-border-hairline pt-8"
                    >
                        <p className="font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase">
                            {t.about.yenEyebrow}
                        </p>
                        <h3 className="mt-2 font-display text-xl font-medium text-brand-navy">
                            {t.about.yenTitle}
                        </h3>
                        <div className="mt-4 grid gap-6 lg:grid-cols-12">
                            <div className="space-y-3 text-sm leading-7 text-ink-body lg:col-span-6">
                                <p>{t.about.yenIntro}</p>
                                <p>{t.about.yenRole}</p>
                            </div>
                            <ul className="space-y-3 lg:col-span-6">
                                {yenPoints.map((point, idx) => {
                                    const Icon = point.icon;
                                    return (
                                        <li
                                            key={point.title}
                                            data-reveal="up"
                                            data-reveal-delay={Math.min(idx * 60, 240)}
                                            className="flex items-start gap-3 rounded-lg border border-border-hairline bg-surface-bg p-3.5"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-card text-brand-navy"
                                            >
                                                <Icon className="h-4 w-4" strokeWidth={1.5} />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-brand-navy">
                                                    {point.title}
                                                </p>
                                                <p className="mt-0.5 text-xs leading-5 text-ink-muted">
                                                    {point.desc}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </div>

                    <div
                        data-reveal="up"
                        data-reveal-delay="80"
                        className="mt-8 flex flex-wrap gap-3 border-t border-border-hairline pt-6"
                    >
                        <Button asChild variant="primary">
                            <Link href="/missions">
                                {t.home.ctaExplore}
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </Button>
                        <Button asChild variant="outline">
                            <Link href="/teams">{t.nav.teams}</Link>
                        </Button>
                    </div>
                </div>
            </section>
        </AppLayout>
    );
}
