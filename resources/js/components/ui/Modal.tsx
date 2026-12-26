import { Dialog as RadixDialog } from 'radix-ui';
import { X } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useT } from '@/i18n/useT';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

const MODAL_OPEN_DURATION = 0.3;
const MODAL_CLOSE_DURATION = 0.18;
const MODAL_ENTER_SCALE = 0.94;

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
    const contentRef = useRef<HTMLDivElement>(null);
    const timelineRef = useRef<gsap.core.Timeline | null>(null);
    const [visible, setVisible] = useState(open);
    // Radix mounts the portal content in a follow-up pass, so refs alone would fire
    // the animation while both nodes are still null. State-backed refs re-trigger once
    // the overlay and content actually exist in the DOM.
    const [contentEl, setContentEl] = useState<HTMLDivElement | null>(null);
    const [overlayEl, setOverlayEl] = useState<HTMLDivElement | null>(null);

    const setContentRef = useCallback((node: HTMLDivElement | null) => {
        contentRef.current = node;
        setContentEl(node);
    }, []);

    useEffect(() => {
        if (open) {
            setVisible(true);
        }
    }, [open]);

    useEffect(() => {
        return () => {
            timelineRef.current?.kill();
        };
    }, []);

    useGSAP(
        () => {
            if (!contentEl) return;

            timelineRef.current?.kill();
            timelineRef.current = null;

            if (open) {
                if (prefersReducedMotion()) {
                    gsap.set([overlayEl, contentEl].filter(Boolean) as Element[], { autoAlpha: 1, scale: 1 });
                    return;
                }

                const timeline = gsap.timeline({
                    onComplete: () => {
                        gsap.set(contentEl, { clearProps: 'transform,opacity,visibility' });
                        if (overlayEl) {
                            gsap.set(overlayEl, { clearProps: 'opacity,visibility' });
                        }
                    },
                });

                if (overlayEl) {
                    timeline.fromTo(
                        overlayEl,
                        { autoAlpha: 0 },
                        { autoAlpha: 1, duration: MODAL_OPEN_DURATION, ease: 'power1.out' },
                        0,
                    );
                }
                timeline.fromTo(
                    contentEl,
                    { autoAlpha: 0, scale: MODAL_ENTER_SCALE },
                    { autoAlpha: 1, scale: 1, duration: MODAL_OPEN_DURATION, ease: 'power3.out' },
                    0,
                );

                timelineRef.current = timeline;
                return;
            }

            if (!visible) return;

            if (prefersReducedMotion()) {
                setVisible(false);
                return;
            }

            const timeline = gsap.timeline({
                onComplete: () => setVisible(false),
            });
            timeline.to(
                contentEl,
                { autoAlpha: 0, scale: MODAL_ENTER_SCALE, duration: MODAL_CLOSE_DURATION, ease: 'power2.in' },
                0,
            );
            if (overlayEl) {
                timeline.to(overlayEl, { autoAlpha: 0, duration: MODAL_CLOSE_DURATION, ease: 'power1.in' }, 0);
            }

            timelineRef.current = timeline;
        },
        { dependencies: [open, visible, contentEl, overlayEl], scope: contentRef },
    );

    return (
        <RadixDialog.Root open={visible} onOpenChange={onOpenChange}>
            <RadixDialog.Portal>
                <RadixDialog.Overlay
                    ref={setOverlayEl}
                    className="no-print fixed inset-0 z-50 bg-brand-navy-solid/45 backdrop-blur-[2px]"
                />
                <RadixDialog.Content
                    ref={setContentRef}
                    className={cn(
                        'fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-surface-card p-6 shadow-[0_8px_24px_rgba(16,38,76,0.12)] focus:outline-none',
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
