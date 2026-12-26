import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';

interface CountUpProps {
    value: number;
    duration?: number;
    delay?: number;
}

export function CountUp({ value, duration = 1.2, delay = 0 }: CountUpProps) {
    const ref = useRef<HTMLSpanElement>(null);

    useGSAP(
        () => {
            const el = ref.current;
            if (!el) return;

            if (prefersReducedMotion()) {
                el.textContent = String(value);
                return;
            }

            const counter = { value: 0 };
            el.textContent = '0';

            const tween = gsap.to(counter, {
                value,
                duration,
                delay,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 88%',
                    once: true,
                },
                onUpdate: () => {
                    el.textContent = String(Math.round(counter.value));
                },
            });

            return () => {
                tween.kill();
            };
        },
        { scope: ref, dependencies: [value, duration, delay], revertOnUpdate: true },
    );

    return (
        <span
            ref={ref}
            className="inline-block text-center tabular-nums"
            style={{ minWidth: `${String(value).length}ch` }}
        >
            {value}
        </span>
    );
}
