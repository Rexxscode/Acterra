import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

interface CountUpProps {
    value: number;
    duration?: number;
    delay?: number;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function CountUp({ value, duration = 1.2, delay = 0 }: CountUpProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const reducedMotion = useReducedMotion();
    const [display, setDisplay] = useState(reducedMotion ? value : 0);

    useEffect(() => {
        if (!inView) return;
        if (reducedMotion) {
            setDisplay(value);
            return;
        }
        const controls = animate(0, value, {
            duration,
            delay,
            ease: EASE,
            onUpdate: (latest) => setDisplay(Math.round(latest)),
        });
        return () => controls.stop();
    }, [inView, value, duration, delay, reducedMotion]);

    return (
        <span ref={ref} className="inline-block text-center tabular-nums" style={{ minWidth: `${String(value).length}ch` }}>
            {display}
        </span>
    );
}
