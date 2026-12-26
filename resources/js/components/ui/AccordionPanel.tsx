import { type ReactNode, useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

interface AccordionPanelProps {
    open: boolean;
    children: ReactNode;
    id?: string;
    className?: string;
    desktopAlwaysOpen?: boolean;
}

const DESKTOP_QUERY = '(min-width: 768px)';

export function AccordionPanel({ open, children, id, className, desktopAlwaysOpen = false }: AccordionPanelProps) {
    const panelRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [isDesktop, setIsDesktop] = useState(
        () => desktopAlwaysOpen && typeof window !== 'undefined' && window.matchMedia(DESKTOP_QUERY).matches,
    );

    useEffect(() => {
        if (!desktopAlwaysOpen) return;
        const mql = window.matchMedia(DESKTOP_QUERY);
        const handleChange = () => setIsDesktop(mql.matches);
        handleChange();
        mql.addEventListener('change', handleChange);
        return () => mql.removeEventListener('change', handleChange);
    }, [desktopAlwaysOpen]);

    const shouldOpen = open || (desktopAlwaysOpen && isDesktop);

    useGSAP(
        () => {
            const panel = panelRef.current;
            const content = contentRef.current;
            if (!panel || !content) return;

            if (prefersReducedMotion()) {
                gsap.set(panel, { height: shouldOpen ? 'auto' : 0, opacity: shouldOpen ? 1 : 0 });
                gsap.set(content, { visibility: shouldOpen ? 'visible' : 'hidden' });
                return;
            }

            gsap.to(panel, {
                height: shouldOpen ? 'auto' : 0,
                opacity: shouldOpen ? 1 : 0,
                duration: 0.22,
                ease: 'power2.out',
                overwrite: 'auto',
            });
            gsap.to(content, {
                visibility: shouldOpen ? 'visible' : 'hidden',
                duration: 0,
                delay: shouldOpen ? 0 : 0.22,
            });
        },
        { dependencies: [shouldOpen], scope: panelRef },
    );

    return (
        <div
            ref={panelRef}
            id={id}
            className={cn('overflow-hidden', className)}
            style={{
                height: shouldOpen ? 'auto' : 0,
                opacity: shouldOpen ? 1 : 0,
            }}
        >
            <div ref={contentRef} style={{ visibility: shouldOpen ? 'visible' : 'hidden' }}>
                {children}
            </div>
        </div>
    );
}
