import { usePage } from '@inertiajs/react';
import type { Locale, SharedProps } from '@/types/models';
import { en } from './en';
import { id, type TranslationSchema } from './id';

export function useT(): { t: TranslationSchema; locale: Locale; pick: (idText: string, enText: string) => string } {
    const { locale } = usePage<SharedProps>().props;
    const activeLocale: Locale = locale === 'en' ? 'en' : 'id';
    const t = activeLocale === 'en' ? en : id;

    return {
        t,
        locale: activeLocale,
        pick: (idText: string, enText: string) => (activeLocale === 'en' ? enText : idText),
    };
}
