import { Fragment, type ElementType, useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';

interface SplitTextProps {
    text: string;
    as?: ElementType;
    className?: string;
    by?: 'char' | 'word';
    delay?: number;
    stagger?: number;
    duration?: number;
}

export function SplitText({
    text,
    as: Tag = 'span',
    className,
    by = 'char',
    delay = 0,
    stagger = 0.018,
    duration = 0.6,
}: SplitTextProps) {
    const rootRef = useRef<HTMLElement | null>(null);
    const words = text.split(/\s+/).filter(Boolean);

    let unitIndex = 0;
    const tokens = words.map((word) => {
        if (by === 'word') {
            return { word, index: unitIndex++, chars: null };
        }
        return {
            word,
            index: 0,
            chars: Array.from(word).map((char) => ({ char, index: unitIndex++ })),
        };
    });

    useGSAP(
        () => {
            const root = rootRef.current;
            if (!root) return;

            const units = gsap.utils.toArray<HTMLElement>('[data-split-unit]', root);
            if (units.length === 0) return;

            if (prefersReducedMotion()) {
                gsap.set(units, { clearProps: 'all' });
                return;
            }

            gsap.fromTo(
                units,
                { yPercent: by === 'char' ? 110 : 100, autoAlpha: 0 },
                {
                    yPercent: 0,
                    autoAlpha: 1,
                    duration,
                    delay,
                    stagger,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity,visibility',
                },
            );
        },
        { scope: rootRef, dependencies: [text, by, delay, stagger, duration], revertOnUpdate: true },
    );

    return (
        <Tag ref={rootRef as never} className={className}>
            <span className="sr-only">{text}</span>
            <span aria-hidden="true" className="inline">
                {tokens.map((token, wordIndex) => (
                    <Fragment key={`${token.word}-${wordIndex}`}>
                        <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                            {token.chars ? (
                                token.chars.map(({ char, index }) => (
                                    <span
                                        key={index}
                                        data-split-unit
                                        className="inline-block will-change-transform"
                                    >
                                        {char}
                                    </span>
                                ))
                            ) : (
                                <span data-split-unit className="inline-block will-change-transform">
                                    {token.word}
                                </span>
                            )}
                        </span>
                        {wordIndex < tokens.length - 1 ? ' ' : null}
                    </Fragment>
                ))}
            </span>
        </Tag>
    );
}
