import { cn } from '@/lib/utils';
import { getInitials } from './UserAvatar';

interface TeamLogoProps {
    name: string;
    src?: string | null;
    className?: string;
    fallbackClassName?: string;
    size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASS: Record<NonNullable<TeamLogoProps['size']>, string> = {
    sm: 'h-10 w-10 rounded-lg text-xs',
    md: 'h-14 w-14 rounded-xl text-sm',
    lg: 'h-20 w-20 rounded-2xl text-xl',
};

export function TeamLogo({ name, src, className, fallbackClassName, size = 'sm' }: TeamLogoProps) {
    if (src) {
        return (
            <img
                src={src}
                alt={name}
                className={cn(
                    'shrink-0 border border-border-hairline bg-surface-card object-cover',
                    SIZE_CLASS[size],
                    className,
                )}
                loading="lazy"
                decoding="async"
            />
        );
    }

    return (
        <span
            aria-hidden="true"
            className={cn(
                'inline-flex shrink-0 items-center justify-center border border-border-hairline bg-brand-navy-solid font-display font-semibold text-white',
                SIZE_CLASS[size],
                className,
                fallbackClassName,
            )}
        >
            {getInitials(name)}
        </span>
    );
}
