import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap',
    {
        variants: {
            variant: {
                navy: 'bg-brand-navy text-white',
                blue: 'bg-blue-50 text-brand-blue border border-blue-200',
                teal: 'bg-status-teal-soft text-status-teal border border-teal-200',
                amber: 'bg-accent-amber-soft text-accent-amber-ink border border-amber-300',
                gold: 'bg-accent-amber text-brand-navy',
                success: 'bg-status-success-soft text-status-success-text border border-emerald-200',
                neutral: 'bg-muted text-ink-muted border border-border-hairline',
                danger: 'bg-red-50 text-destructive border border-red-200',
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
