import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium leading-5 whitespace-nowrap',
    {
        variants: {
            variant: {
                navy: 'bg-brand-navy-solid text-white',
                blue: 'bg-info-soft text-brand-blue border border-info-border',
                teal: 'bg-status-teal-soft text-status-teal border border-status-teal-border',
                amber: 'bg-accent-amber-soft text-accent-amber-ink border border-accent-amber/40',
                gold: 'bg-accent-amber text-brand-navy-solid',
                success: 'bg-status-success-soft text-status-success-text border border-status-success-border',
                neutral: 'bg-muted text-ink-muted border border-border-hairline',
                danger: 'bg-status-danger-soft text-destructive border border-status-danger-border',
            },
        },
        defaultVariants: {
            variant: 'neutral',
        },
    },
);

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
    return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
