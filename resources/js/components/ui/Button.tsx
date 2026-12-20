import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
    {
        variants: {
            variant: {
                primary: 'bg-brand-blue text-white hover:bg-brand-blue-hover',
                navy: 'bg-brand-navy text-white hover:bg-brand-navy-deep',
                amber: 'bg-accent-amber text-brand-navy hover:bg-amber-400',
                success: 'bg-status-success-fill text-white hover:bg-emerald-700',
                outline: 'border border-border-hairline bg-surface-card text-brand-navy hover:bg-secondary',
                ghost: 'text-ink-body hover:bg-secondary hover:text-brand-navy',
                danger: 'bg-destructive text-white hover:bg-red-800',
            },
            size: {
                sm: 'min-h-[44px] px-3.5 text-xs md:min-h-[36px] md:px-3',
                md: 'min-h-[44px] px-4 py-2',
                lg: 'min-h-[48px] px-6 text-base',
                icon: 'h-11 w-11 p-0 md:h-10 md:w-10',
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'md',
        },
    },
);

export interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement>,
        VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
    const Comp = asChild ? Slot.Root : 'button';
    return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
