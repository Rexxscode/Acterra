import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { startAuthFlight } from '@/lib/authFlightTransition';

export default function Register() {
    const { t } = useT();

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        school_name: '',
        city: '',
        country_code: 'ID',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/register');
    };

    const showMismatch =
        data.password_confirmation.length > 0 && data.password !== data.password_confirmation;

    return (
        <AppLayout>
            <Head title={t.auth.registerTitle} />

            <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 lg:py-14">
                <section data-aos="fade-up" className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8">
                    <h1 className="font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy">
                        {t.auth.registerTitle}
                    </h1>
                    <p className="mt-2 text-sm text-ink-muted">{t.auth.registerSubtitle}</p>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-semibold text-brand-navy">
                                {t.auth.name}
                            </label>
                            <input
                                id="name"
                                type="text"
                                required
                                aria-invalid={Boolean(errors.name)}
                                aria-describedby={errors.name ? 'reg-name-error' : undefined}
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm"
                            />
                            {errors.name && (
                                <p id="reg-name-error" role="alert" className="mt-1 text-xs text-destructive">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-brand-navy">
                                {t.auth.email}
                            </label>
                            <input
                                id="email"
                                type="email"
                                required
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={errors.email ? 'reg-email-error' : undefined}
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm"
                            />
                            {errors.email && (
                                <p id="reg-email-error" role="alert" className="mt-1 text-xs text-destructive">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="school_name" className="block text-sm font-semibold text-brand-navy">
                                    {t.auth.school}
                                </label>
                                <input
                                    id="school_name"
                                    type="text"
                                    required
                                    aria-invalid={Boolean(errors.school_name)}
                                    aria-describedby={errors.school_name ? 'reg-school-error' : undefined}
                                    value={data.school_name}
                                    onChange={(e) => setData('school_name', e.target.value)}
                                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm"
                                />
                                {errors.school_name && (
                                    <p id="reg-school-error" role="alert" className="mt-1 text-xs text-destructive">
                                        {errors.school_name}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="city" className="block text-sm font-semibold text-brand-navy">
                                    {t.auth.city}
                                </label>
                                <input
                                    id="city"
                                    type="text"
                                    required
                                    aria-invalid={Boolean(errors.city)}
                                    aria-describedby={errors.city ? 'reg-city-error' : undefined}
                                    value={data.city}
                                    onChange={(e) => setData('city', e.target.value)}
                                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm"
                                />
                                {errors.city && (
                                    <p id="reg-city-error" role="alert" className="mt-1 text-xs text-destructive">
                                        {errors.city}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="country_code" className="block text-sm font-semibold text-brand-navy">
                                {t.auth.country}
                            </label>
                            <select
                                id="country_code"
                                value={data.country_code}
                                onChange={(e) => setData('country_code', e.target.value)}
                                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm"
                            >
                                {Object.entries(t.common.countryNames).map(([code, label]) => (
                                    <option key={code} value={code}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="password" className="block text-sm font-semibold text-brand-navy">
                                    {t.auth.password}
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    required
                                    minLength={8}
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={errors.password ? 'reg-password-error' : undefined}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm"
                                />
                                {errors.password && (
                                    <p id="reg-password-error" role="alert" className="mt-1 text-xs text-destructive">
                                        {errors.password}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label
                                    htmlFor="password_confirmation"
                                    className="block text-sm font-semibold text-brand-navy"
                                >
                                    {t.auth.passwordConfirm}
                                </label>
                                <input
                                    id="password_confirmation"
                                    type="password"
                                    required
                                    minLength={8}
                                    aria-invalid={showMismatch}
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2.5 text-sm"
                                />
                                {showMismatch && (
                                    <p role="alert" className="mt-1 text-xs text-destructive">
                                        {t.auth.passwordConfirm} ≠ {t.auth.password}
                                    </p>
                                )}
                            </div>
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            className="w-full"
                            disabled={processing || showMismatch}
                        >
                            {processing ? t.common.loading : t.auth.submitRegister}
                        </Button>
                    </form>

                    <p className="mt-5 text-center text-sm text-ink-muted">
                        {t.auth.hasAccount}{' '}
                        <Link
                            href="/login"
                            onClick={(event) => startAuthFlight('/login', 'to-login', event)}
                            className="font-semibold text-brand-blue hover:underline"
                        >
                            {t.nav.login}
                        </Link>
                    </p>
                </section>
            </div>
        </AppLayout>
    );
}
