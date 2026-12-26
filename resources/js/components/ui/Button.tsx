import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
    {
        variants: {
            variant: {
                primary: 'bg-brand-blue-solid text-white hover:bg-brand-blue-solid-hover',
                navy: 'bg-brand-navy-solid text-white hover:bg-brand-navy-solid-deep',
                amber: 'bg-accent-amber text-brand-navy-solid hover:bg-accent-amber-hover',
                success: 'bg-status-success-fill text-white hover:bg-status-success-hover',
                outline: 'border border-border-hairline bg-surface-card text-brand-navy hover:bg-secondary',
                ghost: 'text-ink-body hover:bg-secondary hover:text-brand-navy',
                danger: 'bg-destructive-solid text-white hover:bg-status-danger-hover',
            },
            size: {
                sm: 'min-h-11 px-3 text-xs md:min-h-9 md:px-3',
                md: 'min-h-11 px-4 py-2',
                lg: 'min-h-12 px-5 text-sm',
                icon: 'h-11 w-11 p-0 md:h-9 md:w-9',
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
