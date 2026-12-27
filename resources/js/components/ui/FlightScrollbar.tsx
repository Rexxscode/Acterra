import { Cloud, Plane } from 'lucide-react';
import { type KeyboardEvent, type PointerEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useT } from '@/i18n/useT';
import { cn } from '@/lib/utils';

const THUMB_SIZE = 32;

function getMaxScroll(): number {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

export function FlightScrollbar() {
    const { t } = useT();
    const trackRef = useRef<HTMLDivElement>(null);
    const thumbRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ pointerId: number; grabOffset: number } | null>(null);
    const idleTimerRef = useRef<number | undefined>(undefined);
    const lastScrollYRef = useRef(0);
    const [progress, setProgress] = useState(0);
    const [overflowing, setOverflowing] = useState(false);
    const [scrolling, setScrolling] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [direction, setDirection] = useState<'up' | 'down'>('up');

    useLayoutEffect(() => {
        const root = document.documentElement;
        root.classList.add('flight-scrollbar-ready');
        root.classList.remove('flight-scrollbar-dragging');

        return () => {
            root.classList.remove('flight-scrollbar-ready', 'flight-scrollbar-dragging');
        };
    }, []);

    useEffect(() => {
        let frame = 0;

        const measure = () => {
            frame = 0;
            const max = getMaxScroll();
            if (max <= 8) {
                setOverflowing(false);
                setProgress(0);
                return;
            }
            setOverflowing(true);
            setProgress(Math.min(1, Math.max(0, window.scrollY / max)));
        };

        const requestMeasure = () => {
            if (!frame) {
                frame = window.requestAnimationFrame(measure);
            }
        };

        const handleScroll = () => {
            const y = window.scrollY;
            if (y > lastScrollYRef.current + 0.5) {
                setDirection('down');
            } else if (y < lastScrollYRef.current - 0.5) {
                setDirection('up');
            }
            lastScrollYRef.current = y;
            requestMeasure();
            setScrolling(true);
            if (idleTimerRef.current) {
                window.clearTimeout(idleTimerRef.current);
            }
            idleTimerRef.current = window.setTimeout(() => setScrolling(false), 550);
        };

        lastScrollYRef.current = window.scrollY;
        measure();
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', requestMeasure);

        const observer = new ResizeObserver(requestMeasure);
        observer.observe(document.body);
        observer.observe(document.documentElement);

        return () => {
            if (frame) {
                window.cancelAnimationFrame(frame);
            }
            if (idleTimerRef.current) {
                window.clearTimeout(idleTimerRef.current);
            }
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', requestMeasure);
            observer.disconnect();
        };
    }, []);

    const scrollFromClientY = (clientY: number, grabOffset: number) => {
        const track = trackRef.current;
        if (!track) return;

        const rect = track.getBoundingClientRect();
        const range = rect.height - THUMB_SIZE;
        const max = getMaxScroll();
        if (range <= 0 || max <= 0) return;

        const top = Math.min(Math.max(clientY - rect.top - grabOffset, 0), range);
        const target = (top / range) * max;
        const current = window.scrollY;
        if (target > current + 0.5) {
            setDirection('down');
        } else if (target < current - 0.5) {
            setDirection('up');
        }
        window.scrollTo({ top: target, behavior: 'auto' });
    };

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        const track = trackRef.current;
        const thumb = thumbRef.current;
        if (!track || !thumb) return;

        const thumbRect = thumb.getBoundingClientRect();
        const onThumb = event.clientY >= thumbRect.top && event.clientY <= thumbRect.bottom;
        const grabOffset = onThumb ? event.clientY - thumbRect.top : THUMB_SIZE / 2;

        dragRef.current = { pointerId: event.pointerId, grabOffset };
        track.setPointerCapture(event.pointerId);
        document.documentElement.classList.add('flight-scrollbar-dragging');
        setDragging(true);
        event.preventDefault();
        scrollFromClientY(event.clientY, grabOffset);
    };

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        scrollFromClientY(event.clientY, drag.grabOffset);
    };

    const endDrag = useCallback((pointerId?: number) => {
        const drag = dragRef.current;
        if (drag && pointerId !== undefined && drag.pointerId !== pointerId) return;

        dragRef.current = null;
        document.documentElement.classList.remove('flight-scrollbar-dragging');
        setDragging(false);
        if (drag && trackRef.current?.hasPointerCapture(drag.pointerId)) {
            trackRef.current.releasePointerCapture(drag.pointerId);
        }
    }, []);

    useEffect(() => {
        if (!dragging) return;

        const handlePointerEnd = () => endDrag();
        window.addEventListener('pointerup', handlePointerEnd);
        window.addEventListener('pointercancel', handlePointerEnd);
        window.addEventListener('blur', handlePointerEnd);
        return () => {
            window.removeEventListener('pointerup', handlePointerEnd);
            window.removeEventListener('pointercancel', handlePointerEnd);
            window.removeEventListener('blur', handlePointerEnd);
        };
    }, [dragging, endDrag]);

    useEffect(() => {
        if (overflowing) return;
        endDrag();
    }, [overflowing, endDrag]);

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const max = getMaxScroll();
        if (max <= 0) return;

        const pageStep = window.innerHeight * 0.85;
        let target: number | null = null;

        switch (event.key) {
            case 'ArrowDown':
                target = window.scrollY + 56;
                break;
            case 'ArrowUp':
                target = window.scrollY - 56;
                break;
            case 'PageDown':
                target = window.scrollY + pageStep;
                break;
            case 'PageUp':
                target = window.scrollY - pageStep;
                break;
            case 'Home':
                target = 0;
                break;
            case 'End':
                target = max;
                break;
            default:
                return;
        }

        event.preventDefault();
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
            top: Math.min(Math.max(target, 0), max),
            behavior: reduceMotion ? 'auto' : 'smooth',
        });
    };

    if (!overflowing) return null;

    const percent = Math.round(progress * 100);

    return (
        <div
            data-direction={direction}
            className="flight-scrollbar fixed top-[84px] right-1 bottom-5 z-30 w-6 select-none"
        >
            <Cloud
                className="flight-scrollbar-cloud mb-1 h-4 w-4 shrink-0 text-brand-blue/45"
                strokeWidth={1.5}
                aria-hidden="true"
            />

            <div
                ref={trackRef}
                role="scrollbar"
                aria-label={t.common.scrollbarLabel}
                aria-controls="main-content"
                aria-orientation="vertical"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-valuetext={`${percent}%`}
                tabIndex={0}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={(event) => endDrag(event.pointerId)}
                onPointerCancel={(event) => endDrag(event.pointerId)}
                onLostPointerCapture={(event) => endDrag(event.pointerId)}
                onKeyDown={handleKeyDown}
                className={cn(
                    'flight-scrollbar-track relative w-6 flex-1 cursor-pointer touch-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue',
                    scrolling && 'is-scrolling',
                    dragging && 'is-dragging',
                )}
            >
                <span
                    aria-hidden="true"
                    className="flight-scrollbar-route pointer-events-none absolute inset-y-1 left-1/2 w-0.5 -translate-x-1/2 rounded-full"
                />

                <span
                    aria-hidden="true"
                    className="flight-scrollbar-progress pointer-events-none absolute top-0 left-1/2 w-0.5 -translate-x-1/2 rounded-full bg-gradient-to-b from-brand-blue/65 to-brand-blue/20"
                    style={{ height: `calc(${progress * 100}% - ${progress * 16}px)` }}
                />

                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-brand-blue/30"
                />

                <div
                    ref={thumbRef}
                    aria-hidden="true"
                    style={{ top: `calc(${progress * 100}% - ${progress * THUMB_SIZE}px)` }}
                    className="pointer-events-none absolute left-1/2 h-8 w-8 -translate-x-1/2"
                >
                    <div className="flight-scrollbar-thumb flex h-full w-full items-center justify-center rounded-full border border-white/85 bg-brand-blue-solid text-white">
                        <span className="flight-scrollbar-plane inline-flex">
                            <Plane className="h-4 w-4" strokeWidth={1.5} />
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
