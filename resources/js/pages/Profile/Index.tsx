import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Camera, Check, Compass, Cpu, ExternalLink, Globe2, Languages, Lock, Search, Trash2, UserRound } from 'lucide-react';
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { MissionCategory, SharedProps } from '@/types/models';

const AVATAR_ACCEPT = 'image/jpeg,image/png,image/webp';
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export default function ProfileIndex() {
    const { auth } = usePage<SharedProps>().props;
    const { t } = useT();
    const user = auth.user;

    const form = useForm<{
        name: string;
        school_name: string;
        city: string;
        country_code: string;
        locale: 'id' | 'en';
        interests: MissionCategory[];
        passport_is_public: boolean;
        is_searchable: boolean;
        current_password: string;
        password: string;
        password_confirmation: string;
    }>({
        name: user?.name ?? '',
        school_name: user?.school_name ?? '',
        city: user?.city ?? '',
        country_code: user?.country_code ?? 'ID',
        locale: user?.locale ?? 'id',
        interests: user?.interests?.length ? user.interests : ['technology', 'language'],
        passport_is_public: user?.passport_is_public ?? false,
        is_searchable: user?.is_searchable ?? false,
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const toggleInterest = (pillar: MissionCategory) => {
        if (form.data.interests.includes(pillar)) {
            if (form.data.interests.length === 1) {
                return;
            }
            form.setData(
                'interests',
                form.data.interests.filter((item) => item !== pillar),
            );
        } else {
            form.setData('interests', [...form.data.interests, pillar]);
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.patch('/profile', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset('current_password', 'password', 'password_confirmation');
            },
        });
    };

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [avatarError, setAvatarError] = useState<string | null>(null);
    const [avatarBusy, setAvatarBusy] = useState<'upload' | 'remove' | null>(null);

    useEffect(() => {
        return () => {
            if (avatarPreview) {
                URL.revokeObjectURL(avatarPreview);
            }
        };
    }, [avatarPreview]);

    const openAvatarPicker = () => {
        setAvatarError(null);
        fileInputRef.current?.click();
    };

    const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';

        if (!file) {
            return;
        }

        if (!AVATAR_ACCEPT.split(',').includes(file.type) || file.size > AVATAR_MAX_BYTES) {
            setAvatarError(t.profile.avatarInvalid);
            return;
        }

        setAvatarError(null);
        setAvatarBusy('upload');

        const preview = URL.createObjectURL(file);
        setAvatarPreview(preview);

        router.post(
            '/profile/avatar',
            { avatar: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    setAvatarBusy(null);
                    setAvatarPreview(null);
                },
                onSuccess: () => {
                    if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                    }
                },
                onError: () => {
                    setAvatarError(t.profile.avatarInvalid);
                },
            },
        );
    };

    const handleAvatarRemove = () => {
        setAvatarError(null);
        setAvatarBusy('remove');

        router.delete('/profile/avatar', {
            preserveScroll: true,
            onFinish: () => setAvatarBusy(null),
        });
    };

    const avatarSrc = avatarPreview ?? user?.avatar_url ?? null;
    const avatarProcessing = avatarBusy !== null;
    const publicPassportPath = `/p/${user?.explorer_code ?? ''}`;
    const publicPassportUrl =
        typeof window !== 'undefined' ? `${window.location.origin}${publicPassportPath}` : publicPassportPath;

    const pillarOptions: Array<{ key: MissionCategory; label: string; icon: typeof Cpu }> = [
        { key: 'technology', label: t.categories.technology, icon: Cpu },
        { key: 'language', label: t.categories.language, icon: Languages },
        { key: 'leadership', label: t.categories.leadership, icon: Compass },
    ];

    return (
        <AppLayout>
            <Head title={t.profile.title} />

            <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-14">
                <section data-reveal="up" className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h1 className="font-display text-2xl font-medium tracking-[-0.015em] text-brand-navy sm:text-3xl">
                                {t.profile.title}
                            </h1>
                            <p className="mt-2 text-sm leading-6 text-ink-muted">{t.profile.subtitle}</p>
                        </div>
                        <span className="inline-flex items-center gap-2 rounded-lg border border-border-hairline bg-surface-bg px-3 py-2 font-mono text-xs font-medium text-brand-navy">
                            <UserRound className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                            {user?.explorer_code}
                        </span>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-4 border-b border-border-hairline pb-6 sm:gap-5">
                        <UserAvatar
                            name={user?.name ?? ''}
                            src={avatarSrc}
                            size="lg"
                            className={cn(avatarProcessing && 'animate-pulse')}
                        />
                        <div className="min-w-0 flex-1">
                            <p className="font-display text-sm font-medium text-brand-navy">{t.profile.avatarTitle}</p>
                            <p className="mt-1 text-xs leading-5 text-ink-muted">{t.profile.avatarHint}</p>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept={AVATAR_ACCEPT}
                                    onChange={handleAvatarChange}
                                    className="hidden"
                                    tabIndex={-1}
                                    aria-hidden="true"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={openAvatarPicker}
                                    disabled={avatarProcessing}
                                >
                                    <Camera className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                    {avatarBusy === 'upload'
                                        ? t.profile.avatarUploading
                                        : avatarSrc
                                          ? t.profile.avatarChange
                                          : t.profile.avatarUpload}
                                </Button>
                                {user?.avatar_url && !avatarProcessing && (
                                    <Button type="button" variant="ghost" size="sm" onClick={handleAvatarRemove}>
                                        <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        {t.profile.avatarRemove}
                                    </Button>
                                )}
                            </div>
                            {avatarError && (
                                <p role="alert" className="mt-2 text-xs font-medium text-destructive">
                                    {avatarError}
                                </p>
                            )}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                        <fieldset className="space-y-4">
                            <legend className="font-display text-sm font-medium text-brand-navy">
                                {t.profile.identitySection}
                            </legend>

                            <div>
                                <label htmlFor="profile_name" className="block text-sm font-medium text-brand-navy">
                                    {t.auth.name}
                                </label>
                                <input
                                    id="profile_name"
                                    type="text"
                                    required
                                    aria-invalid={Boolean(form.errors.name)}
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                />
                                {form.errors.name && (
                                    <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                                        {form.errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="profile_email" className="block text-sm font-medium text-brand-navy">
                                    {t.auth.email}
                                </label>
                                <input
                                    id="profile_email"
                                    type="email"
                                    readOnly
                                    value={user?.email ?? ''}
                                    aria-describedby="profile_email_hint"
                                    className="mt-1.5 min-h-[44px] w-full cursor-not-allowed rounded-lg border border-input bg-muted px-3 py-2 text-sm text-ink-muted"
                                />
                                <p id="profile_email_hint" className="mt-1 text-xs text-ink-muted">
                                    {t.profile.emailLocked}
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label htmlFor="profile_school" className="block text-sm font-medium text-brand-navy">
                                        {t.auth.school}
                                    </label>
                                    <input
                                        id="profile_school"
                                        type="text"
                                        required
                                        aria-invalid={Boolean(form.errors.school_name)}
                                        value={form.data.school_name}
                                        onChange={(e) => form.setData('school_name', e.target.value)}
                                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                    />
                                    {form.errors.school_name && (
                                        <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                                            {form.errors.school_name}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="profile_city" className="block text-sm font-medium text-brand-navy">
                                        {t.auth.city}
                                    </label>
                                    <input
                                        id="profile_city"
                                        type="text"
                                        required
                                        aria-invalid={Boolean(form.errors.city)}
                                        value={form.data.city}
                                        onChange={(e) => form.setData('city', e.target.value)}
                                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                    />
                                    {form.errors.city && (
                                        <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                                            {form.errors.city}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="profile_country" className="block text-sm font-medium text-brand-navy">
                                        {t.auth.country}
                                    </label>
                                    <select
                                        id="profile_country"
                                        value={form.data.country_code}
                                        onChange={(e) => form.setData('country_code', e.target.value)}
                                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                    >
                                        {Object.entries(t.common.countryNames).map(([code, label]) => (
                                            <option key={code} value={code}>
                                                {label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <span className="block text-sm font-medium text-brand-navy">
                                    {t.onboarding.languageLabel}
                                </span>
                                <div role="group" aria-label={t.onboarding.languageLabel} className="mt-2 grid grid-cols-2 gap-3">
                                    {(['id', 'en'] as const).map((lang) => (
                                        <button
                                            key={lang}
                                            type="button"
                                            aria-pressed={form.data.locale === lang}
                                            onClick={() => form.setData('locale', lang)}
                                            className={cn(
                                                'min-h-[44px] rounded-lg border px-4 py-3 text-sm font-medium transition-colors cursor-pointer',
                                                form.data.locale === lang
                                                    ? 'border-brand-blue bg-info-soft text-brand-blue'
                                                    : 'border-border-hairline bg-surface-card text-ink-body hover:bg-muted',
                                            )}
                                        >
                                            {lang === 'id' ? 'Bahasa Indonesia (ID)' : 'English (EN)'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <span className="block text-sm font-medium text-brand-navy">
                                    {t.onboarding.interestsLabel}
                                </span>
                                <div
                                    role="group"
                                    aria-label={t.onboarding.interestsLabel}
                                    className="mt-2 grid gap-3 sm:grid-cols-3"
                                >
                                    {pillarOptions.map(({ key, label, icon: Icon }) => {
                                        const selected = form.data.interests.includes(key);
                                        return (
                                            <button
                                                key={key}
                                                type="button"
                                                aria-pressed={selected}
                                                onClick={() => toggleInterest(key)}
                                                className={cn(
                                                    'flex min-h-[44px] items-center justify-between rounded-lg border px-4 py-3 text-sm font-medium transition-colors cursor-pointer',
                                                    selected
                                                        ? 'border-brand-navy-solid bg-brand-navy-solid text-white'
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
                                {form.errors.interests && (
                                    <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                                        {form.errors.interests}
                                    </p>
                                )}
                            </div>
                        </fieldset>

                        <fieldset data-reveal="up" data-reveal-delay="40" className="space-y-3 border-t border-border-hairline pt-5">
                            <legend className="font-display text-sm font-medium text-brand-navy">
                                {t.profile.publicPassportTitle}
                            </legend>
                            <div className="flex flex-col gap-4 rounded-xl border border-border-hairline bg-surface-bg p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex min-w-0 items-start gap-3">
                                    <span
                                        aria-hidden="true"
                                        className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-info-soft text-brand-blue"
                                    >
                                        <Globe2 className="h-4 w-4" strokeWidth={1.5} />
                                    </span>
                                    <div className="min-w-0">
                                        <p
                                            id="profile_public_passport_label"
                                            className="text-sm font-medium text-brand-navy"
                                        >
                                            {form.data.passport_is_public
                                                ? t.profile.publicPassportOn
                                                : t.profile.publicPassportOff}
                                        </p>
                                        <p
                                            id="profile_public_passport_hint"
                                            className="mt-1 text-xs leading-5 text-ink-muted"
                                        >
                                            {t.profile.publicPassportHint}
                                        </p>
                                        {form.data.passport_is_public && (
                                            <a
                                                href={publicPassportPath}
                                                target="_blank"
                                                rel="noreferrer"
                                                aria-label={`${t.profile.publicPassportView}: ${publicPassportUrl}`}
                                                className="mt-2 inline-flex min-h-9 max-w-full items-center gap-1.5 break-all font-mono text-xs text-brand-blue hover:underline"
                                            >
                                                <span className="sr-only">{t.profile.publicPassportUrlLabel}: </span>
                                                {publicPassportUrl}
                                                <ExternalLink
                                                    className="h-3.5 w-3.5 shrink-0"
                                                    strokeWidth={1.5}
                                                    aria-hidden="true"
                                                />
                                            </a>
                                        )}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={form.data.passport_is_public}
                                    aria-describedby="profile_public_passport_hint"
                                    aria-label={t.profile.publicPassportToggle}
                                    onClick={() =>
                                        form.setData('passport_is_public', !form.data.passport_is_public)
                                    }
                                    className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 self-start rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue sm:self-center"
                                >
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-150',
                                            form.data.passport_is_public
                                                ? 'border-brand-blue bg-brand-blue-solid'
                                                : 'border-border-hairline bg-muted',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'inline-block h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(16,38,76,0.25)] transition-transform duration-150',
                                                form.data.passport_is_public ? 'translate-x-[22px]' : 'translate-x-0.5',
                                            )}
                                        />
                                    </span>
                                </button>
                            </div>
                            {form.errors.passport_is_public && (
                                <p role="alert" className="text-xs font-medium text-destructive">
                                    {form.errors.passport_is_public}
                                </p>
                            )}
                        </fieldset>

                        <fieldset data-reveal="up" data-reveal-delay="60" className="space-y-3 border-t border-border-hairline pt-5">
                            <legend className="font-display text-sm font-medium text-brand-navy">
                                {t.profile.searchableTitle}
                            </legend>
                            <div className="flex flex-col gap-4 rounded-xl border border-border-hairline bg-surface-bg p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex min-w-0 items-start gap-3">
                                    <span
                                        aria-hidden="true"
                                        className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-info-soft text-brand-blue"
                                    >
                                        <Search className="h-4 w-4" strokeWidth={1.5} />
                                    </span>
                                    <div className="min-w-0">
                                        <p
                                            id="profile_searchable_label"
                                            className="text-sm font-medium text-brand-navy"
                                        >
                                            {form.data.is_searchable
                                                ? t.profile.searchableOn
                                                : t.profile.searchableOff}
                                        </p>
                                        <p
                                            id="profile_searchable_hint"
                                            className="mt-1 text-xs leading-5 text-ink-muted"
                                        >
                                            {t.profile.searchableHint}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={form.data.is_searchable}
                                    aria-describedby="profile_searchable_hint"
                                    aria-label={t.profile.searchableToggle}
                                    onClick={() => form.setData('is_searchable', !form.data.is_searchable)}
                                    className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 self-start rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue sm:self-center"
                                >
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-150',
                                            form.data.is_searchable
                                                ? 'border-brand-blue bg-brand-blue-solid'
                                                : 'border-border-hairline bg-muted',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'inline-block h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(16,38,76,0.25)] transition-transform duration-150',
                                                form.data.is_searchable ? 'translate-x-[22px]' : 'translate-x-0.5',
                                            )}
                                        />
                                    </span>
                                </button>
                            </div>
                            {form.errors.is_searchable && (
                                <p role="alert" className="text-xs font-medium text-destructive">
                                    {form.errors.is_searchable}
                                </p>
                            )}
                        </fieldset>

                        <fieldset data-reveal="up" data-reveal-delay="80" className="space-y-4 border-t border-border-hairline pt-5">
                            <legend className="font-display text-sm font-medium text-brand-navy">
                                {t.profile.passwordSection}
                            </legend>
                            <p className="flex items-center gap-2 text-xs text-ink-muted">
                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                {t.profile.passwordHint}
                            </p>

                            <div>
                                <label htmlFor="profile_current_password" className="block text-sm font-medium text-brand-navy">
                                    {t.profile.currentPassword}
                                </label>
                                <input
                                    id="profile_current_password"
                                    type="password"
                                    autoComplete="current-password"
                                    aria-invalid={Boolean(form.errors.current_password)}
                                    value={form.data.current_password}
                                    onChange={(e) => form.setData('current_password', e.target.value)}
                                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                />
                                {form.errors.current_password && (
                                    <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                                        {form.errors.current_password}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="profile_new_password" className="block text-sm font-medium text-brand-navy">
                                        {t.profile.newPassword}
                                    </label>
                                    <input
                                        id="profile_new_password"
                                        type="password"
                                        minLength={8}
                                        autoComplete="new-password"
                                        aria-invalid={Boolean(form.errors.password)}
                                        value={form.data.password}
                                        onChange={(e) => form.setData('password', e.target.value)}
                                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                    />
                                    {form.errors.password && (
                                        <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                                            {form.errors.password}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="profile_confirm_password" className="block text-sm font-medium text-brand-navy">
                                        {t.profile.confirmPassword}
                                    </label>
                                    <input
                                        id="profile_confirm_password"
                                        type="password"
                                        autoComplete="new-password"
                                        value={form.data.password_confirmation}
                                        onChange={(e) => form.setData('password_confirmation', e.target.value)}
                                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>
                        </fieldset>

                        <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto" disabled={form.processing}>
                            {form.processing ? t.common.processing : t.profile.saveBtn}
                        </Button>
                    </form>
                </section>
            </div>
        </AppLayout>
    );
}
