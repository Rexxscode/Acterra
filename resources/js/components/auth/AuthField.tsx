import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export const authInputClass =
    'block h-11 w-full rounded-xl border border-input/90 bg-surface-card px-3.5 text-base text-ink-primary transition-[border-color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brand-blue/50 focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/15 focus:outline-none sm:text-[15px]';

export function authInputErrorClass(invalid: boolean): string {
    return invalid
        ? 'border-destructive hover:border-destructive focus:border-destructive focus:ring-destructive/10'
        : '';
}

interface AuthFieldProps {
    id: string;
    label: string;
    error?: string;
    errorId?: string;
    hint?: string;
    hintId?: string;
    action?: ReactNode;
    children: ReactNode;
}

export function AuthField({ id, label, error, errorId, hint, hintId, action, children }: AuthFieldProps) {
    return (
        <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="text-sm font-medium text-brand-navy">
                    {label}
                </label>
                {action}
            </div>
            <div className="mt-1.5">{children}</div>
            {error ? (
                <p id={errorId} role="alert" className="mt-1.5 text-[13px] leading-5 font-medium text-destructive">
                    {error}
                </p>
            ) : hint ? (
                <p id={hintId} className="mt-1.5 text-[13px] leading-5 text-ink-muted">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

export function AuthFieldGrid({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={cn('grid gap-4 sm:grid-cols-2', className)}>{children}</div>;
}
