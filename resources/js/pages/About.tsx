import { Head, Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, Sparkles, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';

export default function About() {
    const { t } = useT();

    const principles = [
        { icon: ShieldCheck, title: t.about.p1Title, desc: t.about.p1Desc },
        { icon: CheckCircle2, title: t.about.p2Title, desc: t.about.p2Desc },
        { icon: Sparkles, title: t.about.p3Title, desc: t.about.p3Desc },
        { icon: Globe2, title: t.about.p4Title, desc: t.about.p4Desc },
        { icon: WifiOff, title: t.about.p5Title, desc: t.about.p5Desc },
    ];

    return (
        <AppLayout>
            <Head title={t.about.title} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
                <section className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-10">
                    <h1 className="font-display text-3xl leading-tight font-extrabold text-brand-navy sm:text-4xl">
                        {t.about.headline}
                    </h1>
                    <p className="mt-4 text-base leading-relaxed text-ink-body">{t.about.intro}</p>

                    <div className="mt-8 border-t border-border-hairline pt-8">
                        <h2 className="font-display text-xl font-extrabold text-brand-navy">
                            {t.about.principlesTitle}
                        </h2>
                        <div className="mt-5 grid gap-5 sm:grid-cols-2">
                            {principles.map((item, idx) => {
                                const Icon = item.icon;
                                const isWideLast = idx === principles.length - 1;
                                return (
                                    <div
                                        key={item.title}
                                        className={
                                            isWideLast
                                                ? 'flex items-start gap-3 rounded-xl border border-border-hairline bg-surface-bg p-4 sm:col-span-2'
                                                : 'flex items-start gap-3'
                                        }
                                    >
                                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-brand-navy">
                                            <Icon className="h-4 w-4" aria-hidden="true" />
                                        </span>
                                        <div>
                                            <h3 className="font-display text-base font-bold text-brand-navy">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.desc}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-8 border-t border-border-hairline pt-8">
                        <h2 className="font-display text-xl font-extrabold text-brand-navy">
                            {t.about.rulesTitle}
                        </h2>
                        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-body">
                            <li className="flex items-start gap-2.5">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-status-success-fill" />
                                <span>{t.about.ruleBeginner}</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-blue" />
                                <span>{t.about.ruleIntermediate}</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent-amber" />
                                <span>{t.about.ruleAdvanced}</span>
                            </li>
                        </ul>
                    </div>

                    <div className="mt-8 flex flex-wrap gap-3 border-t border-border-hairline pt-6">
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
