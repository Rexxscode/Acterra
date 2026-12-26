import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, KeyRound } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { startAuthFlight } from '@/lib/authFlightTransition';

interface ResetPasswordProps {
    token: string;
    email: string;
}

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const { t } = useT();
    const { data, setData, post, processing, errors } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/reset-password');
    };

    return (
        <AppLayout>
            <Head title={t.auth.resetTitle} />

            <div className="mx-auto max-w-lg px-4 py-10 sm:px-6 lg:py-16">
                <section data-reveal="up" className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8">
                    <KeyRound className="h-6 w-6 text-brand-blue" strokeWidth={1.5} aria-hidden="true" />
                    <h1 className="mt-4 font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy">
                        {t.auth.resetTitle}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">{t.auth.resetSubtitle}</p>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="reset-email" className="block text-sm font-semibold text-brand-navy">
                                {t.auth.email}
                            </label>
                            <input
                                id="reset-email"
                                type="email"
                                required
                                autoComplete="email"
                                aria-invalid={Boolean(errors.email)}
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm text-ink-body"
                            />
                            {errors.email && (
                                <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="reset-password" className="block text-sm font-semibold text-brand-navy">
                                {t.auth.newPassword}
                            </label>
                            <input
                                id="reset-password"
                                type="password"
                                required
                                minLength={8}
                                autoComplete="new-password"
                                aria-invalid={Boolean(errors.password)}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm text-ink-body"
                            />
                            {errors.password && (
                                <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="reset-password-confirm" className="block text-sm font-semibold text-brand-navy">
                                {t.auth.confirmNewPassword}
                            </label>
                            <input
                                id="reset-password-confirm"
                                type="password"
                                required
                                autoComplete="new-password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm text-ink-body"
                            />
                        </div>

                        <Button type="submit" variant="primary" className="w-full" disabled={processing}>
                            {processing ? t.common.loading : t.auth.resetSubmit}
                        </Button>
                    </form>

                    <p className="mt-5 text-center text-sm">
                        <Link
                            href="/login"
                            onClick={(event) => startAuthFlight('/login', 'to-login', event)}
                            className="inline-flex items-center gap-1.5 font-semibold text-brand-blue hover:underline"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.auth.backToLogin}
                        </Link>
                    </p>
                </section>
            </div>
        </AppLayout>
    );
}
