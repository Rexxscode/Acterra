import { Head, Link } from '@inertiajs/react';
import { Compass, Home } from 'lucide-react';
import { AuthSkyBackdrop } from '@/components/auth/AuthSkyBackdrop';
import { useT } from '@/i18n/useT';

interface ErrorPageProps {
    status: number;
}

const STATUS_TITLES: Record<number, 'code403Title' | 'code404Title' | 'code419Title' | 'code429Title' | 'code500Title'> = {
    403: 'code403Title',
    404: 'code404Title',
    419: 'code419Title',
    429: 'code429Title',
    500: 'code500Title',
};

const STATUS_DESCRIPTIONS: Record<
    number,
    'code403Desc' | 'code404Desc' | 'code419Desc' | 'code429Desc' | 'code500Desc'
> = {
    403: 'code403Desc',
    404: 'code404Desc',
    419: 'code419Desc',
    429: 'code429Desc',
    500: 'code500Desc',
};

export default function ErrorPage({ status }: ErrorPageProps) {
    const { t } = useT();
    const titleKey = STATUS_TITLES[status] ?? 'code500Title';
    const descKey = STATUS_DESCRIPTIONS[status] ?? 'code500Desc';

    return (
        <>
            <Head title={`${status} — ${t.errorPage.title}`} />
            <div className="font-sans text-ink-body relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 antialiased">
                <AuthSkyBackdrop />
                <main className="flex w-full items-center justify-center">
                    <section
                        data-reveal="zoom"
                        className="w-full max-w-lg rounded-2xl border border-border-hairline bg-surface-card p-8 text-center shadow-[0_8px_24px_rgba(16,38,76,0.08)]"
                    >
                        <div className="inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.12em] text-brand-navy uppercase">
                            <Compass className="h-4 w-4 text-brand-blue" strokeWidth={1.5} aria-hidden="true" />
                            ACTERRA
                        </div>
                        <p className="mt-6 font-mono text-5xl font-medium text-brand-blue tabular-nums">{status}</p>
                        <h1 className="mt-3 font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy">
                            {t.errorPage[titleKey]}
                        </h1>
                        <p className="mt-3 text-sm leading-6 text-ink-muted">{t.errorPage[descKey]}</p>
                        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                            <Link
                                href="/"
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand-navy-solid px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-solid"
                            >
                                <Home className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                {t.errorPage.homeBtn}
                            </Link>
                            <Link
                                href="/missions"
                                className="inline-flex min-h-[44px] items-center rounded-lg border border-border-hairline bg-surface-card px-5 text-sm font-semibold text-brand-navy transition-colors hover:bg-secondary"
                            >
                                {t.errorPage.missionsBtn}
                            </Link>
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}
