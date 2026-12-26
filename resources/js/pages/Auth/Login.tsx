import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeftRight, ArrowRight, Loader2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { AuthField, authInputClass, authInputErrorClass } from '@/components/auth/AuthField';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { countryLabel } from '@/components/ui/CategoryBadge';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { startAuthFlight } from '@/lib/authFlightTransition';
import { cn } from '@/lib/utils';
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

    const hero = (
        <>
            <h1 className="font-display text-[clamp(2.65rem,5.4vw,4.3rem)] leading-[0.98] font-medium tracking-[-0.035em] break-words text-balance text-brand-navy">
                {t.auth.loginHeroTitle}
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-ink-body sm:text-base">
                {t.auth.loginHeroSubtitle}
            </p>
        </>
    );

    const demoPanel =
        demo_accounts.length > 0 ? (
            <div className="rounded-3xl border border-border-hairline bg-surface-card/70 p-5 shadow-[0_18px_40px_-32px_rgba(15,23,42,0.28)] sm:p-6">
                <div className="flex items-center gap-2">
                    <ArrowLeftRight className="h-4 w-4 text-brand-blue" strokeWidth={1.6} aria-hidden="true" />
                    <h2 className="font-display text-base font-semibold tracking-[-0.01em] text-brand-navy">
                        {t.auth.quickDemoHeading}
                    </h2>
                </div>
                <p className="mt-1.5 text-[13px] leading-5 text-ink-muted">{t.auth.quickDemoSub}</p>

                <div data-auth-stagger className="-mx-2.5 mt-3 flex flex-col">
                    {demo_accounts.map((account) => {
                        const isBusy = demoLoadingKey === account.key;
                        return (
                            <button
                                key={account.key}
                                type="button"
                                disabled={demoLoadingKey !== null}
                                onClick={() => handleDemoLogin(account.key)}
                                className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-3 text-left transition-colors duration-200 hover:bg-surface-card focus-visible:bg-surface-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:cursor-default disabled:opacity-60"
                            >
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold text-brand-navy">
                                        {isBusy ? t.common.processing : account.label}
                                    </span>
                                    <span className="mt-0.5 block truncate text-xs text-ink-muted">
                                        {account.school_name} ·{' '}
                                        {countryLabel(account.country_code, t.common.countryNames)}
                                    </span>
                                </span>
                                <span className="flex shrink-0 items-center gap-2 text-xs font-medium text-brand-blue">
                                    {t.roles[account.role]}
                                    {isBusy ? (
                                        <Loader2
                                            className="h-4 w-4 animate-spin motion-reduce:animate-none"
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <ArrowRight
                                            className="h-4 w-4 text-brand-navy/40 transition-transform duration-200 group-hover:translate-x-0.5 group-enabled:group-hover:text-brand-navy motion-reduce:transform-none"
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />
                                    )}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        ) : undefined;

    return (
        <AppLayout>
            <Head title={t.auth.loginTitle} />

            <AuthShell hero={hero} aside={demoPanel}>
                <div className="text-center">
                    <h2 className="font-display text-[1.65rem] leading-tight font-semibold tracking-[-0.025em] text-brand-navy">
                        {t.auth.loginFormTitle}
                    </h2>
                    <p className="mt-1.5 text-sm leading-6 text-ink-muted">{t.auth.loginFormSubtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    <AuthField id="email" label={t.auth.email} error={errors.email} errorId="login-email-error">
                        <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? 'login-email-error' : undefined}
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className={cn(authInputClass, authInputErrorClass(Boolean(errors.email)))}
                        />
                    </AuthField>

                    <AuthField
                        id="password"
                        label={t.auth.password}
                        error={errors.password}
                        errorId="login-password-error"
                        action={
                            <Link
                                href="/forgot-password"
                                className="text-[13px] font-medium text-brand-blue transition-colors hover:text-brand-blue-hover hover:underline"
                            >
                                {t.auth.forgotPassword}
                            </Link>
                        }
                    >
                        <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            autoComplete="current-password"
                            aria-invalid={Boolean(errors.password)}
                            aria-describedby={errors.password ? 'login-password-error' : undefined}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className={cn(authInputClass, authInputErrorClass(Boolean(errors.password)))}
                        />
                    </AuthField>

                    <div className="pt-1">
                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            className="h-12 w-full rounded-xl text-[15px] font-semibold"
                            disabled={processing}
                        >
                            {processing ? t.common.loading : t.auth.submitLogin}
                        </Button>
                    </div>
                </form>

                <div className="mt-6 border-t border-border-hairline pt-5 text-center text-sm text-ink-muted">
                    {t.auth.noAccount}{' '}
                    <Link
                        href="/register"
                        onClick={(event) => startAuthFlight('/register', 'to-register', event)}
                        className="font-semibold text-brand-blue underline-offset-4 transition-colors hover:text-brand-blue-hover hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                        {t.nav.register}
                    </Link>
                </div>
            </AuthShell>
        </AppLayout>
    );
}
