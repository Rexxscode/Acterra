import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Mail } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { startAuthFlight } from '@/lib/authFlightTransition';

export default function ForgotPassword() {
    const { t } = useT();
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/forgot-password');
    };

    return (
        <AppLayout>
            <Head title={t.auth.forgotTitle} />

            <div className="mx-auto max-w-lg px-4 py-10 sm:px-6 lg:py-16">
                <section data-reveal="up" className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8">
                    <Mail className="h-6 w-6 text-brand-blue" strokeWidth={1.5} aria-hidden="true" />
                    <h1 className="mt-4 font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy">
                        {t.auth.forgotTitle}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">{t.auth.forgotSubtitle}</p>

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
                                aria-describedby={errors.email ? 'forgot-email-error' : undefined}
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm text-ink-body"
                            />
                            {errors.email && (
                                <p id="forgot-email-error" role="alert" className="mt-1 text-xs font-medium text-destructive">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <Button type="submit" variant="primary" className="w-full" disabled={processing}>
                            {processing ? t.common.loading : t.auth.sendResetLink}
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
