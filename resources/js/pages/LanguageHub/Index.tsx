import { Head, router, usePage } from '@inertiajs/react';
import { CheckCircle2, ChevronDown, Languages, Lightbulb, Search, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AccordionPanel } from '@/components/ui/AccordionPanel';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useOfflineDraft } from '@/hooks/useOfflineDraft';
import { useSpeech } from '@/hooks/useSpeech';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { GSAP_EASE, gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import type { PhraseCard, PhraseCategory, SharedProps } from '@/types/models';

interface LanguageHubProps {
    cards: PhraseCard[];
}

export default function LanguageHubIndex({ cards }: LanguageHubProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, pick } = useT();
    const { speak, speakingKey, isSupported } = useSpeech();

    const [activeCategory, setActiveCategory] = useState<'all' | PhraseCategory>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [onlyUnmastered, setOnlyUnmastered] = useState(false);
    const [openTips, setOpenTips] = useState<Record<number, boolean>>({});
    const [togglingCardId, setTogglingCardId] = useState<number | null>(null);

    const { value: guestMastered, setValue: setGuestMastered } = useOfflineDraft<number[]>(
        'acterra_guest_phrases',
        [],
    );

    const mergedGuestRef = useRef(false);
    const deckRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!auth.user || mergedGuestRef.current || guestMastered.length === 0) {
            return;
        }
        mergedGuestRef.current = true;
        router.post(
            '/language-hub/merge-mastery',
            { ids: guestMastered },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setGuestMastered([]),
                onError: () => {
                    mergedGuestRef.current = false;
                },
            },
        );
    }, [auth.user, guestMastered, setGuestMastered]);

    const isCardMastered = (card: PhraseCard) =>
        auth.user ? Boolean(card.is_mastered) : guestMastered.includes(card.id);

    const totalMastered = cards.filter(isCardMastered).length;
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const visibleCards = cards.filter((card) => {
        if (activeCategory !== 'all' && card.category !== activeCategory) return false;
        if (onlyUnmastered && isCardMastered(card)) return false;
        if (normalizedQuery) {
            const haystack = `${card.phrase_id} ${card.phrase_en} ${card.context_id} ${card.context_en}`.toLowerCase();
            if (!haystack.includes(normalizedQuery)) return false;
        }
        return true;
    });

    const toggleMaster = (card: PhraseCard) => {
        if (auth.user) {
            setTogglingCardId(card.id);
            router.post(
                `/language-hub/${card.id}/master`,
                {},
                {
                    preserveScroll: true,
                    onFinish: () => setTogglingCardId(null),
                },
            );
            return;
        }
        if (guestMastered.includes(card.id)) {
            setGuestMastered(guestMastered.filter((id) => id !== card.id));
        } else {
            setGuestMastered([...guestMastered, card.id]);
        }
    };

    const toggleTip = (cardId: number) => {
        setOpenTips((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
    };

    useGSAP(
        () => {
            const deck = deckRef.current;
            if (!deck) return;

            const cards = gsap.utils.toArray<HTMLElement>('[data-phrase-card]', deck);
            if (cards.length === 0) return;

            if (prefersReducedMotion()) {
                gsap.set(cards, { clearProps: 'all' });
                return;
            }

            gsap.fromTo(
                cards,
                { autoAlpha: 0, y: 16 },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.45,
                    stagger: 0.05,
                    ease: GSAP_EASE.out,
                    clearProps: 'transform,opacity,visibility',
                },
            );
        },
        { dependencies: [activeCategory], scope: deckRef, revertOnUpdate: true },
    );

    const categoryLabels: Record<PhraseCategory, string> = {
        ice_breaker: t.languageHub.catIceBreaker,
        collaboration: t.languageHub.catCollaboration,
        polite_feedback: t.languageHub.catPoliteFeedback,
        daily: t.languageHub.catDaily,
    };

    return (
        <AppLayout>
            <Head title={t.languageHub.title} />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
                <header data-reveal="up" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="font-display text-3xl font-medium tracking-[-0.015em] text-brand-navy">
                            {t.languageHub.title}
                        </h1>
                        <p className="mt-2 text-sm text-ink-muted">{t.languageHub.subtitle}</p>
                    </div>
                    <div className="inline-flex items-center gap-3 rounded-xl border border-border-hairline bg-surface-card px-4 py-3">
                        <Languages className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                        <div>
                            <div className="font-mono text-base font-medium text-brand-navy tabular-nums">
                                {totalMastered} / {cards.length}
                            </div>
                            <div className="text-xs text-ink-muted">{t.languageHub.masteredCount}</div>
                        </div>
                    </div>
                </header>

                {/* Search + Unmastered Toggle + Category Tabs */}
                <div
                    data-reveal="up"
                    data-reveal-delay="60"
                    className="mt-6 flex flex-col gap-3 rounded-xl border border-border-hairline bg-surface-card p-4"
                >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <div className="relative flex-1">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
                                aria-hidden="true"
                            />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={t.languageHub.searchPlaceholder}
                                aria-label={t.languageHub.searchPlaceholder}
                                className="min-h-[44px] w-full rounded-lg border border-input bg-surface-bg py-2 pr-4 pl-10 text-sm text-ink-body placeholder:text-ink-muted"
                            />
                        </div>
                        <button
                            type="button"
                            aria-pressed={onlyUnmastered}
                            onClick={() => setOnlyUnmastered((prev) => !prev)}
                            className={cn(
                                'inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border px-4 text-xs font-semibold transition-colors cursor-pointer',
                                onlyUnmastered
                                    ? 'border-brand-navy-solid bg-brand-navy-solid text-white'
                                    : 'border-border-hairline bg-surface-bg text-ink-body hover:bg-secondary',
                            )}
                        >
                            {t.languageHub.onlyUnmastered}
                        </button>
                    </div>

                    <div
                        className="flex flex-wrap gap-2 border-t border-border-hairline pt-3"
                        role="tablist"
                        aria-label={t.languageHub.tabsLabel}
                    >
                        {(['all', 'ice_breaker', 'collaboration', 'polite_feedback', 'daily'] as const).map((cat) => (
                            <button
                                key={cat}
                                id={`phrase-tab-${cat}`}
                                type="button"
                                role="tab"
                                aria-selected={activeCategory === cat}
                                aria-controls="phrase-deck-panel"
                                onClick={() => setActiveCategory(cat)}
                                className={cn(
                                    'min-h-11 rounded-lg px-3 text-xs font-medium transition-colors duration-150 md:min-h-9 cursor-pointer',
                                    activeCategory === cat
                                        ? 'bg-brand-navy-solid text-white'
                                        : 'border border-border-hairline bg-surface-card text-ink-body hover:bg-secondary',
                                )}
                            >
                                {cat === 'all' ? t.common.all : categoryLabels[cat]}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Phrase & Culture Cards Grid */}
                <section
                    key={activeCategory}
                    ref={deckRef}
                    id="phrase-deck-panel"
                    role="tabpanel"
                    aria-labelledby={`phrase-tab-${activeCategory}`}
                    aria-label={t.languageHub.deckLabel}
                    className="mt-6 grid gap-4 md:grid-cols-2"
                >
                    {visibleCards.length === 0 ? (
                        <div className="rounded-xl border border-border-hairline bg-surface-card p-10 text-center md:col-span-2">
                            <p className="text-sm font-medium text-ink-muted">{t.languageHub.emptyState}</p>
                        </div>
                    ) : (
                        visibleCards.map((card) => {
                            const mastered = isCardMastered(card);
                            const tipOpen = Boolean(openTips[card.id]);
                            const isToggling = togglingCardId === card.id;

                            return (
                                <article
                                    key={card.id}
                                    data-phrase-card
                                    className={cn(
                                        'flex flex-col justify-between rounded-xl border bg-surface-card p-5 transition-colors',
                                        mastered ? 'border-status-success-border' : 'border-border-hairline',
                                    )}
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <Badge variant="teal">{categoryLabels[card.category]}</Badge>
                                            {mastered && (
                                                <Badge variant="success">
                                                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                    {t.languageHub.masteredBadge}
                                                </Badge>
                                            )}
                                        </div>

                                        <p className="mt-3 text-base leading-snug font-medium text-brand-navy">
                                            “{card.phrase_id}”
                                        </p>
                                        <p className="mt-1.5 text-sm leading-snug text-brand-blue">
                                            “{card.phrase_en}”
                                        </p>
                                        <p className="mt-1.5 text-xs text-ink-muted">/{card.pronunciation_hint}/</p>

                                        <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                                            <span className="font-semibold text-brand-navy">
                                                {t.languageHub.contextLabel}:
                                            </span>{' '}
                                            {pick(card.context_id, card.context_en)}
                                        </p>

                                        {/* Collapsible Culture Tip — smooth grid accordion */}
                                        <div className="mt-3 border-t border-border-hairline pt-2.5">
                                            <button
                                                type="button"
                                                aria-expanded={tipOpen}
                                                onClick={() => toggleTip(card.id)}
                                                className="inline-flex min-h-10 items-center gap-1.5 text-xs font-medium text-accent-amber-ink hover:underline cursor-pointer"
                                            >
                                                <Lightbulb className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                                {tipOpen ? t.languageHub.hideCultureTip : t.languageHub.showCultureTip}
                                                <ChevronDown
                                                    className={cn(
                                                        'h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                                                        tipOpen && 'rotate-180',
                                                    )}
                                                    strokeWidth={1.5}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                            <AccordionPanel open={tipOpen}>
                                                <p className="pt-1.5 text-xs leading-relaxed text-ink-body">
                                                    {pick(card.culture_tip_id, card.culture_tip_en)}
                                                </p>
                                            </AccordionPanel>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-hairline pt-4">
                                        <div className="flex flex-wrap gap-2">
                                            {isSupported && (
                                                <>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => speak(card.phrase_en, 'en-US', `en-${card.id}`)}
                                                    >
                                                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                        {speakingKey === `en-${card.id}` ? '...' : t.languageHub.listenEn}
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => speak(card.phrase_id, 'id-ID', `id-${card.id}`)}
                                                    >
                                                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                        {speakingKey === `id-${card.id}` ? '...' : t.languageHub.listenId}
                                                    </Button>
                                                </>
                                            )}
                                        </div>

                                        <Button
                                            type="button"
                                            size="sm"
                                            variant={mastered ? 'success' : 'navy'}
                                            disabled={isToggling}
                                            onClick={() => toggleMaster(card)}
                                        >
                                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                            {isToggling
                                                ? t.common.processing
                                                : mastered
                                                  ? t.languageHub.masteredBadge
                                                  : t.languageHub.markMastered}
                                        </Button>
                                    </div>
                                </article>
                            );
                        })
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
