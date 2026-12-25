import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeftRight } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { countryLabel } from '@/components/ui/CategoryBadge';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { startAuthFlight } from '@/lib/authFlightTransition';
import type { SharedProps } from '@/types/models';

export default function Login() {
    const { demo_accounts } = usePage<SharedProps>().props;
    const { t } = useT();
    const [demoLoadingKey, setDemoLoadingKey] = useState<string | null>(null);

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    const handleDemoLogin = (key: string) => {
        setDemoLoadingKey(key);
        router.post(
            `/demo-login/${key}`,
            {},
            {
                onFinish: () => setDemoLoadingKey(null),
            },
        );
    };

    return (
        <AppLayout>
            <Head title={t.auth.loginTitle} />

            <div className="mx-auto grid max-w-4xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
                {/* Standard Email Login */}
                <section
                    data-aos="fade-right"
                    className={`rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8 ${
                        demo_accounts.length > 0 ? 'lg:col-span-7' : 'max-w-xl lg:col-span-12'
                    }`}
                >
                    <h1 className="font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy">
                        {t.auth.loginTitle}
                    </h1>
                    <p className="mt-2 text-sm text-ink-muted">{t.auth.loginSubtitle}</p>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-brand-navy">
                                {t.auth.email}
                            </label>
                            <input
                                id="email"
                                type="email"
                                required
                                autoComplete="email"
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={errors.email ? 'login-email-error' : undefined}
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm text-ink-body"
                            />
                            {errors.email && (
                                <p id="login-email-error" role="alert" className="mt-1 text-xs font-medium text-destructive">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <label htmlFor="password" className="block text-sm font-semibold text-brand-navy">
                                    {t.auth.password}
                                </label>
                                <Link
                                    href="/forgot-password"
                                    className="text-xs font-semibold text-brand-blue hover:underline"
                                >
                                    {t.auth.forgotPassword}
                                </Link>
                            </div>
                            <input
                                id="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={errors.password ? 'login-password-error' : undefined}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm text-ink-body"
                            />
                            {errors.password && (
                                <p id="login-password-error" role="alert" className="mt-1 text-xs font-medium text-destructive">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <Button type="submit" variant="primary" className="w-full" disabled={processing}>
                            {processing ? t.common.loading : t.auth.submitLogin}
                        </Button>
                    </form>

                    <p className="mt-5 text-center text-sm text-ink-muted">
                        {t.auth.noAccount}{' '}
                        <Link
                            href="/register"
                            onClick={(event) => startAuthFlight('/register', 'to-register', event)}
                            className="font-semibold text-brand-blue hover:underline"
                        >
                            {t.nav.register}
                        </Link>
                    </p>
                </section>

                {/* 1-Click Reviewer Demo Access */}
                {demo_accounts.length > 0 && (
                <aside
                    data-aos="fade-left"
                    data-aos-delay="100"
                    className="rounded-xl border border-brand-navy bg-brand-navy p-6 text-white sm:p-8 lg:col-span-5"
                >
                    <h2 className="inline-flex items-center gap-2 font-display text-lg font-medium text-white">
                        <ArrowLeftRight className="h-4 w-4 text-accent-amber" strokeWidth={1.5} aria-hidden="true" />
                        {t.auth.quickDemoHeading}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-flap-muted">{t.auth.quickDemoSub}</p>

                    <div className="mt-5 space-y-3">
                        {demo_accounts.map((account) => {
                            const isBusy = demoLoadingKey === account.key;
                            return (
                                <button
                                    key={account.key}
                                    type="button"
                                    disabled={demoLoadingKey !== null}
                                    onClick={() => handleDemoLogin(account.key)}
                                    className="flex min-h-12 w-full items-center justify-between gap-2 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-left transition-colors duration-150 hover:bg-white/15 disabled:opacity-60 cursor-pointer"
                                >
                                    <div>
                                        <p className="text-sm font-medium text-white">
                                            {isBusy ? t.common.processing : account.label}
                                        </p>
                                        <p className="text-xs text-flap-muted">
                                            {account.school_name} ·{' '}
                                            {countryLabel(account.country_code, t.common.countryNames)}
                                        </p>
                                    </div>
                                    <span className="shrink-0 rounded-md bg-accent-amber px-2 py-0.5 text-xs font-medium text-brand-navy">
                                        {t.roles[account.role]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </aside>
                )}
            </div>
        </AppLayout>
    );
}
