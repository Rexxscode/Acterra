import { cn } from '@/lib/utils';

interface UserAvatarProps {
    name: string;
    src?: string | null;
    className?: string;
    fallbackClassName?: string;
    size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASS: Record<NonNullable<UserAvatarProps['size']>, string> = {
    sm: 'h-6 w-6 text-[11px]',
    md: 'h-8 w-8 text-xs',
    lg: 'h-20 w-20 text-2xl',
};

export function getInitials(fullName: string): string {
    return fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export function UserAvatar({ name, src, className, fallbackClassName, size = 'sm' }: UserAvatarProps) {
    const initials = getInitials(name);

    if (src) {
        return (
            <img
                src={src}
                alt={name}
                className={cn('shrink-0 rounded-full object-cover', SIZE_CLASS[size], className)}
                loading="lazy"
                decoding="async"
            />
        );
    }

    return (
        <span
            aria-hidden="true"
            className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-full bg-brand-navy-solid font-medium text-white',
                SIZE_CLASS[size],
                className,
                fallbackClassName,
            )}
        >
            {initials}
        </span>
    );
}
