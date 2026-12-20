import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpenCheck,
    Compass,
    Cpu,
    Languages,
    Lightbulb,
    Sparkles,
    Volume2,
} from 'lucide-react';
import { useState } from 'react';
import { MissionTicketCard } from '@/components/missions/MissionTicketCard';
import { Button } from '@/components/ui/Button';
import { useSpeech } from '@/hooks/useSpeech';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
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
    const { auth } = usePage<SharedProps>().props;
    const { t, pick } = useT();
    const { speak, speakingKey, isSupported } = useSpeech();
    const [startingDemo, setStartingDemo] = useState(false);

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
            title: t.categories.technology,
            desc: t.home.pillarTechDesc,
            cta: t.home.pillarTechCta,
            count: pillarCounts?.technology ?? 4,
            href: '/missions?category=technology',
            badgeClass: 'text-brand-blue bg-info-soft',
        },
        {
            key: 'language' as const,
            routeCode: 'ACT-LANG',
            icon: Languages,
            title: t.categories.language,
            desc: t.home.pillarLangDesc,
            cta: t.home.pillarLangCta,
            count: pillarCounts?.language ?? 4,
            href: '/missions?category=language',
            badgeClass: 'text-status-teal bg-status-teal-soft',
        },
        {
            key: 'leadership' as const,
            routeCode: 'ACT-LEAD',
            icon: Compass,
            title: t.categories.leadership,
            desc: t.home.pillarLeadDesc,
            cta: t.home.pillarLeadCta,
            count: pillarCounts?.leadership ?? 4,
            href: '/missions?category=leadership',
            badgeClass: 'text-accent-amber-ink bg-accent-amber-soft',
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

            {/* Opening Hero + Hinged Split-Flap Telemetry Board */}
            <section className="border-b border-border-hairline bg-surface-card">
                <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
                    <div className="lg:col-span-7">
                        <h1 className="font-display text-3xl leading-[1.12] font-extrabold tracking-tight text-brand-navy sm:text-5xl">
                            {t.home.headline}
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                            {t.home.subheadline}
                        </p>

                        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                            {auth.user ? (
                                <>
                                    <Button asChild size="lg" variant="primary" className="w-full sm:w-auto">
                                        <Link href="/missions">
                                            {t.home.ctaExplore}
                                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                                        <Link href="/passport">
                                            <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                                            {t.nav.passport}
                                        </Link>
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button asChild size="lg" variant="primary" className="w-full sm:w-auto">
                                        <Link href="/register">
                                            {t.home.ctaPrimary}
                                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        size="lg"
                                        variant="navy"
                                        disabled={startingDemo}
                                        onClick={handleQuickDemo}
                                        className="w-full sm:w-auto"
                                    >
                                        <Sparkles className="h-4 w-4 text-accent-amber" aria-hidden="true" />
                                        {startingDemo ? t.common.processing : t.home.ctaDemo}
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Split-Flap Expedition Telemetry Board */}
                    <div className="lg:col-span-5">
                        <div className="overflow-hidden rounded-xl border border-brand-navy bg-flap-bg text-flap-text">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3.5">
                                <span className="font-display text-sm font-bold tracking-tight">
                                    {t.home.liveBoardTitle}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded bg-flap-tile px-2 py-0.5 text-xs font-semibold text-accent-amber">
                                    {t.home.cohortBadge}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-px bg-white/10">
                                {telemetry.map((item) => (
                                    <div key={item.label} className="bg-flap-bg p-5">
                                        <div className="flap-tile inline-flex rounded bg-flap-tile px-3 py-1.5 font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">
                                            {String(item.value).padStart(2, '0')}
                                        </div>
                                        <p className="mt-2.5 text-xs font-medium text-flap-muted">{item.label}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-brand-navy-deep px-5 py-3 text-xs text-flap-muted">
                                <span className="font-mono tracking-wide">ID · JP · MY · SG · AU · PH</span>
                                <span className="font-display font-bold tracking-tight text-accent-amber">
                                    Impact Over Points
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Three Student Impact Pillars — Expedition Route Directory (non-generic horizontal strips) */}
            <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
                <div className="max-w-2xl">
                    <h2 className="font-display text-2xl font-extrabold text-brand-navy sm:text-3xl">
                        {t.home.pillarsTitle}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">{t.home.pillarsDesc}</p>
                </div>

                <div className="mt-6 divide-y divide-border-hairline overflow-hidden rounded-xl border border-border-hairline bg-surface-card">
                    {pillars.map((pillar) => {
                        const Icon = pillar.icon;
                        return (
                            <Link
                                key={pillar.key}
                                href={pillar.href}
                                className="group grid gap-4 p-5 transition-colors duration-100 hover:bg-surface-bg/70 sm:p-6 md:grid-cols-12 md:items-center"
                            >
                                <div className="flex items-center gap-3 md:col-span-4">
                                    <span
                                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${pillar.badgeClass}`}
                                    >
                                        <Icon className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                    <div>
                                        <h3 className="font-display text-lg font-extrabold text-brand-navy group-hover:text-brand-blue">
                                            {pillar.title}
                                        </h3>
                                        <span className="font-mono text-xs text-ink-muted tabular-nums">
                                            {pillar.routeCode} · {pillar.count} {t.home.missionsCountSuffix}
                                        </span>
                                    </div>
                                </div>

                                <p className="text-sm leading-relaxed text-ink-muted md:col-span-5">{pillar.desc}</p>

                                <div className="flex items-center md:col-span-3 md:justify-end">
                                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue group-hover:underline">
                                        {pillar.cta}
                                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Featured Missions (Boarding Pass Ticket Cards) */}
            <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="font-display text-2xl font-extrabold text-brand-navy sm:text-3xl">
                            {t.home.featuredTitle}
                        </h2>
                        <p className="mt-1.5 text-sm text-ink-muted">{t.home.featuredSubtitle}</p>
                    </div>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/missions">
                            {t.home.viewAllMissions}
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </Button>
                </div>

                <div className="mt-6 flex flex-col gap-4">
                    {featuredMissions.map((mission) => (
                        <MissionTicketCard key={mission.id} mission={mission} />
                    ))}
                </div>
            </section>

            {/* Daily Phrase & Culture Tip Preview */}
            {dailyPhrase && (
                <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                    <div className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-status-teal-soft text-status-teal">
                                    <Languages className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <h2 className="font-display text-xl font-extrabold text-brand-navy">
                                    {t.home.dailyPhraseTitle}
                                </h2>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/language-hub">
                                    {t.home.openLanguageHub}
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                            </Button>
                        </div>

                        <div className="mt-6 grid gap-6 border-t border-border-hairline pt-6 lg:grid-cols-12">
                            <div className="lg:col-span-7">
                                <p className="text-lg font-semibold text-brand-navy">“{dailyPhrase.phrase_id}”</p>
                                <p className="mt-2 text-base font-medium text-brand-blue">“{dailyPhrase.phrase_en}”</p>
                                <p className="mt-2 text-xs italic text-ink-muted">
                                    /{dailyPhrase.pronunciation_hint}/
                                </p>

                                {isSupported && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => speak(dailyPhrase.phrase_en, 'en-US', 'home-en')}
                                        >
                                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                                            {speakingKey === 'home-en' ? '...' : t.languageHub.listenEn}
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => speak(dailyPhrase.phrase_id, 'id-ID', 'home-id')}
                                        >
                                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                                            {speakingKey === 'home-id' ? '...' : t.languageHub.listenId}
                                        </Button>
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-border-hairline pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-amber-ink">
                                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                                    {t.languageHub.cultureTipLabel}
                                </div>
                                <p className="mt-2 text-sm leading-relaxed text-ink-body">
                                    {pick(dailyPhrase.culture_tip_id, dailyPhrase.culture_tip_en)}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* 5-Step Connected Expedition Itinerary */}
            <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <h2 className="font-display text-2xl font-extrabold text-brand-navy">{t.home.howItWorksTitle}</h2>
                <ol className="mt-6 grid divide-y divide-border-hairline overflow-hidden rounded-xl border border-border-hairline bg-surface-card lg:grid-cols-5 lg:divide-x lg:divide-y-0">
                    {journeySteps.map((item) => (
                        <li key={item.step} className="p-5">
                            <span className="font-mono text-xs font-semibold text-brand-blue tabular-nums">
                                {item.step}
                            </span>
                            <h3 className="mt-2 font-display text-base font-bold text-brand-navy">{item.title}</h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{item.desc}</p>
                        </li>
                    ))}
                </ol>
            </section>
        </AppLayout>
    );
}
