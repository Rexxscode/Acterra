import { Head, Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, TrendingUp, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';

export default function About() {
    const { t } = useT();

    const principles = [
        { code: '01', icon: ShieldCheck, title: t.about.p1Title, desc: t.about.p1Desc },
        { code: '02', icon: CheckCircle2, title: t.about.p2Title, desc: t.about.p2Desc },
        { code: '03', icon: TrendingUp, title: t.about.p3Title, desc: t.about.p3Desc },
        { code: '04', icon: Globe2, title: t.about.p4Title, desc: t.about.p4Desc },
        { code: '05', icon: WifiOff, title: t.about.p5Title, desc: t.about.p5Desc },
    ];

    return (
        <AppLayout>
            <Head title={t.about.title} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
                <section data-aos="fade-up" className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-10">
                    <h1 className="max-w-3xl font-display text-3xl leading-tight font-medium tracking-[-0.015em] text-brand-navy sm:text-4xl">
                        {t.about.headline}
                    </h1>
                    <p className="mt-4 max-w-xl text-base leading-7 text-ink-body">{t.about.intro}</p>

                    {/* Balanced Expedition Charter Principles */}
                    <div className="mt-8 border-t border-border-hairline pt-8">
                        <h2 className="font-display text-xl font-medium text-brand-navy">
                            {t.about.principlesTitle}
                        </h2>
                        <ol className="mt-5 divide-y divide-border-hairline border-y border-border-hairline">
                            {principles.map((item, idx) => {
                                const Icon = item.icon;
                                return (
                                    <li
                                        key={item.title}
                                        data-aos="fade-up"
                                        data-aos-delay={Math.min(idx * 60, 240)}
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
                                                <h3 className="font-display text-base font-semibold text-brand-navy">
                                                    {item.title}
                                                </h3>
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

                    <div data-aos="fade-up" className="mt-8 pt-2">
                        <h2 className="font-display text-xl font-medium text-brand-navy">{t.about.rulesTitle}</h2>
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

                    <div data-aos="fade-up" data-aos-delay="80" className="mt-8 flex flex-wrap gap-3 border-t border-border-hairline pt-6">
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
                </section>
            </div>
        </AppLayout>
    );
}
