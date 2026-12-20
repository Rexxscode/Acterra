import { Dialog as RadixDialog } from 'radix-ui';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '@/i18n/useT';
import { cn } from '@/lib/utils';

interface ModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
}

export function Modal({ open, onOpenChange, title, description, children, className }: ModalProps) {
    const { t } = useT();

    return (
        <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
            <RadixDialog.Portal>
                <RadixDialog.Overlay className="no-print motion-dialog-overlay fixed inset-0 z-50 bg-brand-navy/45 backdrop-blur-[2px]" />
                <RadixDialog.Content
                    className={cn(
                        'motion-dialog-content fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-surface-card p-6 shadow-[0_8px_24px_rgba(16,38,76,0.12)] focus:outline-none',
                        className,
                    )}
                >
                    <div className="no-print flex items-start justify-between gap-4">
                        <div>
                            <RadixDialog.Title className="font-display text-lg font-semibold text-brand-navy">
                                {title}
                            </RadixDialog.Title>
                            {description && (
                                <RadixDialog.Description className="mt-1 text-sm text-ink-muted">
                                    {description}
                                </RadixDialog.Description>
                            )}
                        </div>
                        <RadixDialog.Close
                            aria-label={t.common.close}
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-secondary hover:text-brand-navy cursor-pointer"
                        >
                            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        </RadixDialog.Close>
                    </div>
                    <div className="mt-4">{children}</div>
                </RadixDialog.Content>
            </RadixDialog.Portal>
        </RadixDialog.Root>
    );
}
