import { Head, Link, useForm } from '@inertiajs/react';
import { Check, ChevronDown } from 'lucide-react';
import type { FormEvent } from 'react';
import { AuthField, AuthFieldGrid, authInputClass, authInputErrorClass } from '@/components/auth/AuthField';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { startAuthFlight } from '@/lib/authFlightTransition';
import { cn } from '@/lib/utils';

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
    const confirmationError = showMismatch ? t.auth.passwordMismatch : errors.password_confirmation;
    const confirmationInvalid = Boolean(confirmationError);

    const hero = (
        <>
            <h1 className="font-display text-[clamp(2.65rem,5.4vw,4.3rem)] leading-[0.98] font-medium tracking-[-0.035em] break-words text-balance text-brand-navy">
                {t.auth.registerHeroTitle}
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-ink-body sm:text-base">
                {t.auth.registerHeroSubtitle}
            </p>
        </>
    );

    const perksPanel = (
        <div className="rounded-3xl border border-border-hairline bg-surface-card/70 p-5 shadow-[0_18px_40px_-32px_rgba(15,23,42,0.28)] sm:p-6">
            <h2 className="font-display text-base font-semibold tracking-[-0.01em] text-brand-navy">
                {t.auth.registerPerksTitle}
            </h2>
            <ul className="mt-3 space-y-2.5">
                {[t.auth.registerPerk1, t.auth.registerPerk2, t.auth.registerPerk3].map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5 text-sm leading-6 text-ink-body">
                        <span
                            aria-hidden="true"
                            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue"
                        >
                            <Check className="h-3 w-3" strokeWidth={2.2} />
                        </span>
                        <span>{perk}</span>
                    </li>
                ))}
            </ul>
        </div>
    );

    return (
        <AppLayout>
            <Head title={t.auth.registerTitle} />

            <AuthShell hero={hero} aside={perksPanel}>
                <div className="text-center">
                    <h2 className="font-display text-[1.65rem] leading-tight font-semibold tracking-[-0.025em] text-brand-navy">
                        {t.auth.registerFormTitle}
                    </h2>
                    <p className="mt-1.5 text-sm leading-6 text-ink-muted">{t.auth.registerFormSubtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-5">
                    <fieldset>
                        <legend className="px-0 text-[13px] font-semibold text-brand-navy/70">
                            {t.auth.registerIdentity}
                        </legend>
                        <div className="mt-3 space-y-4">
                            <AuthFieldGrid>
                                <AuthField id="name" label={t.auth.name} error={errors.name} errorId="reg-name-error">
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        required
                                        autoComplete="name"
                                        aria-invalid={Boolean(errors.name)}
                                        aria-describedby={errors.name ? 'reg-name-error' : undefined}
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={cn(authInputClass, authInputErrorClass(Boolean(errors.name)))}
                                    />
                                </AuthField>

                                <AuthField
                                    id="email"
                                    label={t.auth.email}
                                    error={errors.email}
                                    errorId="reg-email-error"
                                >
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        aria-invalid={Boolean(errors.email)}
                                        aria-describedby={errors.email ? 'reg-email-error' : undefined}
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={cn(authInputClass, authInputErrorClass(Boolean(errors.email)))}
                                    />
                                </AuthField>
                            </AuthFieldGrid>

                            <AuthField
                                id="school_name"
                                label={t.auth.school}
                                error={errors.school_name}
                                errorId="reg-school-error"
                            >
                                <input
                                    id="school_name"
                                    name="school_name"
                                    type="text"
                                    required
                                    autoComplete="organization"
                                    aria-invalid={Boolean(errors.school_name)}
                                    aria-describedby={errors.school_name ? 'reg-school-error' : undefined}
                                    value={data.school_name}
                                    onChange={(e) => setData('school_name', e.target.value)}
                                    className={cn(authInputClass, authInputErrorClass(Boolean(errors.school_name)))}
                                />
                            </AuthField>

                            <AuthFieldGrid>
                                <AuthField id="city" label={t.auth.city} error={errors.city} errorId="reg-city-error">
                                    <input
                                        id="city"
                                        name="city"
                                        type="text"
                                        required
                                        autoComplete="address-level2"
                                        aria-invalid={Boolean(errors.city)}
                                        aria-describedby={errors.city ? 'reg-city-error' : undefined}
                                        value={data.city}
                                        onChange={(e) => setData('city', e.target.value)}
                                        className={cn(authInputClass, authInputErrorClass(Boolean(errors.city)))}
                                    />
                                </AuthField>

                                <AuthField
                                    id="country_code"
                                    label={t.auth.country}
                                    error={errors.country_code}
                                    errorId="reg-country-error"
                                >
                                    <div className="relative">
                                        <select
                                            id="country_code"
                                            name="country_code"
                                            autoComplete="country"
                                            aria-invalid={Boolean(errors.country_code)}
                                            aria-describedby={errors.country_code ? 'reg-country-error' : undefined}
                                            value={data.country_code}
                                            onChange={(e) => setData('country_code', e.target.value)}
                                            className={cn(
                                                authInputClass,
                                                authInputErrorClass(Boolean(errors.country_code)),
                                                'cursor-pointer appearance-none pr-10',
                                            )}
                                        >
                                            {Object.entries(t.common.countryNames).map(([code, label]) => (
                                                <option key={code} value={code}>
                                                    {label}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-ink-muted"
                                            strokeWidth={1.6}
                                            aria-hidden="true"
                                        />
                                    </div>
                                </AuthField>
                            </AuthFieldGrid>
                        </div>
                    </fieldset>

                    <fieldset>
                        <legend className="px-0 text-[13px] font-semibold text-brand-navy/70">
                            {t.auth.registerSecurity}
                        </legend>
                        <AuthFieldGrid className="mt-3">
                            <AuthField
                                id="password"
                                label={t.auth.password}
                                error={errors.password}
                                errorId="reg-password-error"
                                hint={t.auth.passwordHint}
                                hintId="reg-password-hint"
                            >
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={
                                        errors.password ? 'reg-password-error' : 'reg-password-hint'
                                    }
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className={cn(authInputClass, authInputErrorClass(Boolean(errors.password)))}
                                />
                            </AuthField>

                            <AuthField
                                id="password_confirmation"
                                label={t.auth.passwordConfirm}
                                error={confirmationError}
                                errorId="reg-password-confirm-error"
                            >
                                <input
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    type="password"
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    aria-invalid={confirmationInvalid}
                                    aria-describedby={
                                        confirmationInvalid ? 'reg-password-confirm-error' : undefined
                                    }
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    className={cn(authInputClass, authInputErrorClass(confirmationInvalid))}
                                />
                            </AuthField>
                        </AuthFieldGrid>
                    </fieldset>

                    <div className="pt-1">
                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            className="h-12 w-full rounded-xl text-[15px] font-semibold"
                            disabled={processing || showMismatch}
                        >
                            {processing ? t.common.loading : t.auth.submitRegister}
                        </Button>
                    </div>
                </form>

                <div className="mt-6 border-t border-border-hairline pt-5 text-center text-sm text-ink-muted">
                    {t.auth.hasAccount}{' '}
                    <Link
                        href="/login"
                        onClick={(event) => startAuthFlight('/login', 'to-login', event)}
                        className="font-semibold text-brand-blue underline-offset-4 transition-colors hover:text-brand-blue-hover hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                        {t.nav.login}
                    </Link>
                </div>
            </AuthShell>
        </AppLayout>
    );
}
