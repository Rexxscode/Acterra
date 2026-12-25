import { motion, useReducedMotion } from 'motion/react';
import { Fragment, type ElementType } from 'react';

interface SplitTextProps {
    text: string;
    as?: ElementType;
    className?: string;
    by?: 'char' | 'word';
    delay?: number;
    stagger?: number;
    duration?: number;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SplitText({
    text,
    as: Tag = 'span',
    className,
    by = 'char',
    delay = 0,
    stagger = 0.018,
    duration = 0.6,
}: SplitTextProps) {
    const reducedMotion = useReducedMotion();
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

    const animateState = (index: number) => {
        const transition = reducedMotion
            ? { duration: 0.12, delay: 0 }
            : { duration, delay: delay + index * stagger, ease: EASE };

        return {
            initial: reducedMotion ? { opacity: 0, y: '0%' } : { opacity: 0, y: by === 'char' ? '110%' : '100%' },
            animate: { opacity: 1, y: '0%' },
            transition,
        };
    };

    return (
        <Tag className={className}>
            <span className="sr-only">{text}</span>
            <span aria-hidden="true" className="inline">
                {tokens.map((token, wordIndex) => (
                    <Fragment key={`${token.word}-${wordIndex}`}>
                        <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                            {token.chars ? (
                                token.chars.map(({ char, index }) => (
                                    <motion.span
                                        key={index}
                                        className="inline-block will-change-transform"
                                        {...animateState(index)}
                                    >
                                        {char}
                                    </motion.span>
                                ))
                            ) : (
                                <motion.span
                                    className="inline-block will-change-transform"
                                    {...animateState(token.index)}
                                >
                                    {token.word}
                                </motion.span>
                            )}
                        </span>
                        {wordIndex < tokens.length - 1 ? ' ' : null}
                    </Fragment>
                ))}
            </span>
        </Tag>
    );
}
