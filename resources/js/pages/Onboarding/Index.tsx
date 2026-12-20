import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Check, Compass, Cpu, Languages } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { MissionCategory, SharedProps } from '@/types/models';

export default function Onboarding() {
    const { auth, locale } = usePage<SharedProps>().props;
    const { t } = useT();
    const user = auth.user;

    const { data, setData, post, processing, errors } = useForm<{
        locale: 'id' | 'en';
        school_name: string;
        city: string;
        country_code: string;
        interests: MissionCategory[];
    }>({
        locale: user?.locale ?? locale,
        school_name: user?.school_name ?? '',
        city: user?.city ?? '',
        country_code: user?.country_code ?? 'ID',
        interests: user?.interests?.length ? user.interests : ['technology', 'language'],
    });

    const toggleInterest = (pillar: MissionCategory) => {
        if (data.interests.includes(pillar)) {
            if (data.interests.length === 1) {
                return;
            }
            setData(
                'interests',
                data.interests.filter((item) => item !== pillar),
            );
        } else {
            setData('interests', [...data.interests, pillar]);
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/onboarding');
    };

    const pillarOptions: Array<{ key: MissionCategory; label: string; icon: typeof Cpu }> = [
        { key: 'technology', label: t.categories.technology, icon: Cpu },
        { key: 'language', label: t.categories.language, icon: Languages },
        { key: 'leadership', label: t.categories.leadership, icon: Compass },
    ];

    return (
        <AppLayout>
            <Head title={t.onboarding.title} />

            <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-14">
                <section className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8">
                    <h1 className="font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy sm:text-3xl">
                        {t.onboarding.title}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">{t.onboarding.subtitle}</p>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                        <div>
                            <span className="block text-sm font-semibold text-brand-navy">
                                {t.onboarding.languageLabel}
                            </span>
                            <div
                                role="group"
                                aria-label={t.onboarding.languageLabel}
                                className="mt-2 grid grid-cols-2 gap-3"
                            >
                                {(['id', 'en'] as const).map((lang) => (
                                    <button
                                        key={lang}
                                        type="button"
                                        aria-pressed={data.locale === lang}
                                        onClick={() => setData('locale', lang)}
                                        className={cn(
                                            'min-h-[44px] rounded-lg border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer',
                                            data.locale === lang
                                                ? 'border-brand-blue bg-info-soft text-brand-blue'
                                                : 'border-border-hairline bg-surface-card text-ink-body hover:bg-muted',
                                        )}
                                    >
                                        {lang === 'id' ? 'Bahasa Indonesia (ID)' : 'English (EN)'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <label htmlFor="school_name" className="block text-sm font-semibold text-brand-navy">
                                    {t.auth.school}
                                </label>
                                <input
                                    id="school_name"
                                    type="text"
                                    required
                                    aria-invalid={Boolean(errors.school_name)}
                                    value={data.school_name}
                                    onChange={(e) => setData('school_name', e.target.value)}
                                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                />
                                {errors.school_name && (
                                    <p role="alert" className="mt-1 text-xs font-medium text-destructive">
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
                                    value={data.city}
                                    onChange={(e) => setData('city', e.target.value)}
                                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                />
                                {errors.city && (
                                    <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                                        {errors.city}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="country_code" className="block text-sm font-semibold text-brand-navy">
                                    {t.auth.country}
                                </label>
                                <select
                                    id="country_code"
                                    value={data.country_code}
                                    onChange={(e) => setData('country_code', e.target.value)}
                                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                >
                                    <option value="ID">Indonesia</option>
                                    <option value="MY">Malaysia</option>
                                    <option value="SG">Singapore</option>
                                    <option value="JP">Japan</option>
                                    <option value="AU">Australia</option>
                                    <option value="PH">Philippines</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <span className="block text-sm font-semibold text-brand-navy">
                                {t.onboarding.interestsLabel}
                            </span>
                            <div
                                role="group"
                                aria-label={t.onboarding.interestsLabel}
                                className="mt-2 grid gap-3 sm:grid-cols-3"
                            >
                                {pillarOptions.map(({ key, label, icon: Icon }) => {
                                    const selected = data.interests.includes(key);
                                    return (
                                        <button
                                            key={key}
                                            type="button"
                                            aria-pressed={selected}
                                            onClick={() => toggleInterest(key)}
                                            className={cn(
                                                'flex min-h-[44px] items-center justify-between rounded-lg border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer',
                                                selected
                                                    ? 'border-brand-navy bg-brand-navy text-white'
                                                    : 'border-border-hairline bg-surface-card text-brand-navy hover:bg-muted',
                                            )}
                                        >
                                            <span className="inline-flex items-center gap-2">
                                                <Icon className="h-4 w-4" aria-hidden="true" />
                                                {label}
                                            </span>
                                            {selected && <Check className="h-4 w-4 text-accent-amber" aria-hidden="true" />}
                                        </button>
                                    );
                                })}
                            </div>
                            {errors.interests && (
                                <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                                    {errors.interests}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                className="flex-1"
                                disabled={processing}
                            >
                                {processing ? t.common.loading : t.onboarding.saveAndContinue}
                            </Button>
                            <Button asChild variant="outline" size="lg" className="sm:w-auto">
                                <Link href="/missions">{t.onboarding.skipToMissions}</Link>
                            </Button>
                        </div>
                    </form>
                </section>
            </div>
        </AppLayout>
    );
}
