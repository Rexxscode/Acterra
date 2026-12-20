import { useT } from '@/i18n/useT';
import type { MissionCategory } from '@/types/models';
import { Badge } from './Badge';

export function CategoryBadge({ category }: { category: MissionCategory }) {
    const { t } = useT();

    if (category === 'technology') {
        return (
            <Badge variant="neutral" className="text-brand-navy">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-blue" aria-hidden="true" />
                {t.categories.technology}
            </Badge>
        );
    }

    if (category === 'language') {
        return (
            <Badge variant="neutral" className="text-brand-navy">
                <span className="h-1.5 w-1.5 rounded-full bg-status-teal" aria-hidden="true" />
                {t.categories.language}
            </Badge>
        );
    }

    return (
        <Badge variant="neutral" className="text-brand-navy">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-amber" aria-hidden="true" />
            {t.categories.leadership}
        </Badge>
    );
}

const COUNTRY_NAMES: Record<string, string> = {
    ID: 'Indonesia',
    JP: 'Japan',
    MY: 'Malaysia',
    SG: 'Singapore',
    AU: 'Australia',
    PH: 'Philippines',
};

export function countryLabel(code: string): string {
    return COUNTRY_NAMES[code.toUpperCase()] ?? code.toUpperCase();
}
