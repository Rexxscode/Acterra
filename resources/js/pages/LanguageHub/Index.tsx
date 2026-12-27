import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    ChevronDown,
    Heart,
    Languages,
    Lightbulb,
    Pencil,
    Plus,
    Search,
    Trash2,
    Volume2,
} from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { AccordionPanel } from '@/components/ui/AccordionPanel';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useOfflineDraft } from '@/hooks/useOfflineDraft';
import { useSpeech } from '@/hooks/useSpeech';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { GSAP_EASE, gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import type { PhraseCard, PhraseCategory, SharedProps } from '@/types/models';

interface PhraseCardFormData {
    category: PhraseCategory;
    phrase_id: string;
    phrase_en: string;
    pronunciation_hint: string;
    context_id: string;
    context_en: string;
    culture_tip_id: string;
    culture_tip_en: string;
}

const EMPTY_CARD_FORM: PhraseCardFormData = {
    category: 'ice_breaker',
    phrase_id: '',
    phrase_en: '',
    pronunciation_hint: '',
    context_id: '',
    context_en: '',
    culture_tip_id: '',
    culture_tip_en: '',
};

const CATEGORY_ORDER: PhraseCategory[] = ['ice_breaker', 'collaboration', 'polite_feedback', 'daily'];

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
    const [likingCardId, setLikingCardId] = useState<number | null>(null);
    const [cardModalOpen, setCardModalOpen] = useState(false);
    const [editingCard, setEditingCard] = useState<PhraseCard | null>(null);
    const [deletingCard, setDeletingCard] = useState<PhraseCard | null>(null);
    const [deletingBusy, setDeletingBusy] = useState(false);

    const cardForm = useForm<PhraseCardFormData>({ ...EMPTY_CARD_FORM });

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

    const visibleCurated = visibleCards.filter((card) => card.source !== 'community');
    const visibleCommunity = visibleCards.filter((card) => card.source === 'community');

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

    const toggleLike = (card: PhraseCard) => {
        if (!auth.user) return;
        setLikingCardId(card.id);
        router.post(
            `/language-hub/${card.id}/like`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setLikingCardId(null),
            },
        );
    };

    const toggleTip = (cardId: number) => {
        setOpenTips((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
    };

    const openCreateCard = () => {
        setEditingCard(null);
        cardForm.clearErrors();
        cardForm.setData({ ...EMPTY_CARD_FORM });
        setCardModalOpen(true);
    };

    const openEditCard = (card: PhraseCard) => {
        setEditingCard(card);
        cardForm.clearErrors();
        cardForm.setData({
            category: card.category,
            phrase_id: card.phrase_id,
            phrase_en: card.phrase_en,
            pronunciation_hint: card.pronunciation_hint,
            context_id: card.context_id,
            context_en: card.context_en,
            culture_tip_id: card.culture_tip_id,
            culture_tip_en: card.culture_tip_en,
        });
        setCardModalOpen(true);
    };

    const closeCardModal = () => {
        setCardModalOpen(false);
        setEditingCard(null);
        cardForm.clearErrors();
    };

    const submitCard = (e: FormEvent) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => closeCardModal(),
        };

        if (editingCard) {
            cardForm.patch(`/language-hub/${editingCard.id}`, options);
            return;
        }

        cardForm.post('/language-hub', options);
    };

    const confirmDeleteCard = () => {
        if (!deletingCard) return;
        setDeletingBusy(true);
        router.delete(`/language-hub/${deletingCard.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeletingCard(null),
            onFinish: () => setDeletingBusy(false),
        });
    };

    useGSAP(
        () => {
            const deck = deckRef.current;
            if (!deck) return;

            const cardNodes = gsap.utils.toArray<HTMLElement>('[data-phrase-card]', deck);
            if (cardNodes.length === 0) return;

            if (prefersReducedMotion()) {
                gsap.set(cardNodes, { clearProps: 'all' });
                return;
            }

            gsap.fromTo(
                cardNodes,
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

    const renderCard = (card: PhraseCard) => {
        const mastered = isCardMastered(card);
        const tipOpen = Boolean(openTips[card.id]);
        const isToggling = togglingCardId === card.id;
        const isCommunity = card.source === 'community';
        const isOwn = Boolean(card.is_own);
        const liked = Boolean(card.is_liked);
        const tipText = pick(card.culture_tip_id, card.culture_tip_en).trim();
        const hasTip = tipText.length > 0;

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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="teal">{categoryLabels[card.category]}</Badge>
                            {isCommunity && <Badge variant="blue">{t.languageHub.communityBadge}</Badge>}
                            {isOwn && <Badge variant="amber">{t.languageHub.ownCardBadge}</Badge>}
                        </div>
                        {mastered && (
                            <Badge variant="success">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                {t.languageHub.masteredBadge}
                            </Badge>
                        )}
                    </div>

                    {isCommunity && card.author_name && (
                        <div className="mt-3 flex items-center gap-2.5">
                            <UserAvatar
                                name={card.author_name}
                                src={card.author_avatar_url}
                                size="sm"
                                className="h-7 w-7 text-[10px]"
                            />
                            <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-brand-navy">
                                    {card.author_name}
                                </p>
                                {(card.author_school || card.author_country_code) && (
                                    <p className="truncate text-[11px] text-ink-muted">
                                        {[card.author_school, card.author_country_code]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    <p className="mt-3 text-base leading-snug font-medium text-brand-navy">“{card.phrase_id}”</p>
                    <p className="mt-1.5 text-sm leading-snug text-brand-blue">“{card.phrase_en}”</p>
                    {card.pronunciation_hint ? (
                        <p className="mt-1.5 text-xs text-ink-muted">/{card.pronunciation_hint}/</p>
                    ) : (
                        <p className="mt-1.5 text-xs text-ink-muted italic">{t.languageHub.noPronunciation}</p>
                    )}

                    <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                        <span className="font-medium text-brand-navy">{t.languageHub.contextLabel}:</span>{' '}
                        {pick(card.context_id, card.context_en)}
                    </p>

                    {hasTip && (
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
                                <p className="pt-1.5 text-xs leading-relaxed text-ink-body">{tipText}</p>
                            </AccordionPanel>
                        </div>
                    )}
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
                        {isOwn && (
                            <>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openEditCard(card)}
                                    aria-label={`${t.languageHub.editCardBtn} — ${card.phrase_id}`}
                                >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                    {t.languageHub.editCardBtn}
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setDeletingCard(card)}
                                    aria-label={`${t.languageHub.deleteCardBtn} — ${card.phrase_id}`}
                                >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    {t.languageHub.deleteCardBtn}
                                </Button>
                            </>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5">
                        {auth.user ? (
                            <button
                                type="button"
                                aria-pressed={liked}
                                aria-label={`${liked ? t.languageHub.likedBtn : t.languageHub.likeBtn} — ${card.phrase_id}`}
                                disabled={likingCardId === card.id}
                                onClick={() => toggleLike(card)}
                                className={cn(
                                    'inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 md:min-h-9',
                                    liked
                                        ? 'text-brand-blue hover:bg-info-soft'
                                        : 'text-ink-muted hover:bg-secondary hover:text-brand-navy',
                                )}
                            >
                                <Heart
                                    className={cn('h-4 w-4', liked && 'fill-current')}
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                />
                                <span className="font-mono tabular-nums">{card.likes_count ?? 0}</span>
                            </button>
                        ) : (
                            <Link
                                href="/login"
                                title={t.languageHub.loginToLike}
                                aria-label={`${t.languageHub.loginToLike} (${card.likes_count ?? 0})`}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-ink-muted transition-colors hover:bg-secondary hover:text-brand-navy md:min-h-9"
                            >
                                <Heart className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                <span className="font-mono tabular-nums">{card.likes_count ?? 0}</span>
                            </Link>
                        )}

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
                </div>
            </article>
        );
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
                    <div className="flex flex-wrap items-center gap-3">
                        {auth.user ? (
                            <Button type="button" variant="primary" onClick={openCreateCard}>
                                <Plus className="h-4 w-4" aria-hidden="true" />
                                {t.languageHub.createCardBtn}
                            </Button>
                        ) : (
                            <Button asChild variant="outline">
                                <Link href="/login">
                                    <Plus className="h-4 w-4" aria-hidden="true" />
                                    {t.languageHub.loginToCreate}
                                </Link>
                            </Button>
                        )}
                        <div className="inline-flex items-center gap-3 rounded-xl border border-border-hairline bg-surface-card px-4 py-3">
                            <Languages className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                            <div>
                                <div className="font-mono text-base font-medium text-brand-navy tabular-nums">
                                    {totalMastered} / {cards.length}
                                </div>
                                <div className="text-xs text-ink-muted">{t.languageHub.masteredCount}</div>
                            </div>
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
                                'inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border px-4 text-xs font-medium transition-colors cursor-pointer',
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
                        {(['all', ...CATEGORY_ORDER] as const).map((cat) => (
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
                    className="mt-6 space-y-8"
                >
                    {visibleCards.length === 0 ? (
                        <div className="rounded-xl border border-border-hairline bg-surface-card p-10 text-center">
                            <p className="text-sm font-medium text-ink-muted">{t.languageHub.emptyState}</p>
                        </div>
                    ) : (
                        <>
                            {visibleCurated.length > 0 && (
                                <div>
                                    <div className="mb-3 flex items-center gap-2">
                                        <h2 className="font-display text-lg font-medium tracking-[-0.01em] text-brand-navy">
                                            {t.languageHub.curatedSectionLabel}
                                        </h2>
                                        <Badge variant="neutral">{visibleCurated.length}</Badge>
                                    </div>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {visibleCurated.map(renderCard)}
                                    </div>
                                </div>
                            )}

                            {visibleCommunity.length > 0 && (
                                <div>
                                    <div className="mb-3 flex items-center gap-2">
                                        <h2 className="font-display text-lg font-medium tracking-[-0.01em] text-brand-navy">
                                            {t.languageHub.communitySectionLabel}
                                        </h2>
                                        <Badge variant="neutral">{visibleCommunity.length}</Badge>
                                    </div>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {visibleCommunity.map(renderCard)}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </div>

            {/* Create / Edit Card Modal */}
            <Modal
                open={cardModalOpen}
                onOpenChange={(open) => {
                    if (!open) closeCardModal();
                }}
                title={editingCard ? t.languageHub.editCardTitle : t.languageHub.createCardTitle}
                description={editingCard ? t.languageHub.editCardDesc : t.languageHub.createCardDesc}
            >
                <form onSubmit={submitCard} className="space-y-4">
                    <div>
                        <label htmlFor="card_category" className="block text-sm font-medium text-brand-navy">
                            {t.languageHub.categoryLabel}
                        </label>
                        <select
                            id="card_category"
                            value={cardForm.data.category}
                            onChange={(e) => cardForm.setData('category', e.target.value as PhraseCategory)}
                            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2 text-sm"
                        >
                            {CATEGORY_ORDER.map((cat) => (
                                <option key={cat} value={cat}>
                                    {categoryLabels[cat]}
                                </option>
                            ))}
                        </select>
                        {cardForm.errors.category && (
                            <p role="alert" className="mt-1 text-xs text-destructive">
                                {cardForm.errors.category}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="card_phrase_id" className="block text-sm font-medium text-brand-navy">
                            {t.languageHub.phraseIdLabel}
                        </label>
                        <input
                            id="card_phrase_id"
                            type="text"
                            required
                            minLength={3}
                            maxLength={220}
                            value={cardForm.data.phrase_id}
                            onChange={(e) => cardForm.setData('phrase_id', e.target.value)}
                            aria-invalid={Boolean(cardForm.errors.phrase_id)}
                            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2 text-sm"
                        />
                        {cardForm.errors.phrase_id && (
                            <p role="alert" className="mt-1 text-xs text-destructive">
                                {cardForm.errors.phrase_id}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="card_phrase_en" className="block text-sm font-medium text-brand-navy">
                            {t.languageHub.phraseEnLabel}
                        </label>
                        <input
                            id="card_phrase_en"
                            type="text"
                            required
                            minLength={3}
                            maxLength={220}
                            value={cardForm.data.phrase_en}
                            onChange={(e) => cardForm.setData('phrase_en', e.target.value)}
                            aria-invalid={Boolean(cardForm.errors.phrase_en)}
                            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2 text-sm"
                        />
                        {cardForm.errors.phrase_en && (
                            <p role="alert" className="mt-1 text-xs text-destructive">
                                {cardForm.errors.phrase_en}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="card_pronunciation" className="block text-sm font-medium text-brand-navy">
                            {t.languageHub.pronunciationLabel}
                            <span className="ml-1.5 text-xs font-normal text-ink-muted">
                                ({t.languageHub.cultureTipOptional})
                            </span>
                        </label>
                        <input
                            id="card_pronunciation"
                            type="text"
                            maxLength={220}
                            placeholder={t.languageHub.pronunciationHint}
                            value={cardForm.data.pronunciation_hint}
                            onChange={(e) => cardForm.setData('pronunciation_hint', e.target.value)}
                            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-input bg-surface-card px-3.5 py-2 text-sm"
                        />
                        {cardForm.errors.pronunciation_hint && (
                            <p role="alert" className="mt-1 text-xs text-destructive">
                                {cardForm.errors.pronunciation_hint}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="card_context_id" className="block text-sm font-medium text-brand-navy">
                            {t.languageHub.contextIdLabel}
                        </label>
                        <textarea
                            id="card_context_id"
                            rows={2}
                            required
                            minLength={5}
                            maxLength={600}
                            value={cardForm.data.context_id}
                            onChange={(e) => cardForm.setData('context_id', e.target.value)}
                            aria-invalid={Boolean(cardForm.errors.context_id)}
                            className="mt-1.5 w-full rounded-lg border border-input bg-surface-card p-3 text-sm"
                        />
                        {cardForm.errors.context_id && (
                            <p role="alert" className="mt-1 text-xs text-destructive">
                                {cardForm.errors.context_id}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="card_context_en" className="block text-sm font-medium text-brand-navy">
                            {t.languageHub.contextEnLabel}
                        </label>
                        <textarea
                            id="card_context_en"
                            rows={2}
                            required
                            minLength={5}
                            maxLength={600}
                            value={cardForm.data.context_en}
                            onChange={(e) => cardForm.setData('context_en', e.target.value)}
                            aria-invalid={Boolean(cardForm.errors.context_en)}
                            className="mt-1.5 w-full rounded-lg border border-input bg-surface-card p-3 text-sm"
                        />
                        {cardForm.errors.context_en && (
                            <p role="alert" className="mt-1 text-xs text-destructive">
                                {cardForm.errors.context_en}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="card_tip_id" className="block text-sm font-medium text-brand-navy">
                            {t.languageHub.cultureTipIdLabel}
                            <span className="ml-1.5 text-xs font-normal text-ink-muted">
                                ({t.languageHub.cultureTipOptional})
                            </span>
                        </label>
                        <textarea
                            id="card_tip_id"
                            rows={2}
                            maxLength={600}
                            value={cardForm.data.culture_tip_id}
                            onChange={(e) => cardForm.setData('culture_tip_id', e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-input bg-surface-card p-3 text-sm"
                        />
                        {cardForm.errors.culture_tip_id && (
                            <p role="alert" className="mt-1 text-xs text-destructive">
                                {cardForm.errors.culture_tip_id}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="card_tip_en" className="block text-sm font-medium text-brand-navy">
                            {t.languageHub.cultureTipEnLabel}
                            <span className="ml-1.5 text-xs font-normal text-ink-muted">
                                ({t.languageHub.cultureTipOptional})
                            </span>
                        </label>
                        <textarea
                            id="card_tip_en"
                            rows={2}
                            maxLength={600}
                            value={cardForm.data.culture_tip_en}
                            onChange={(e) => cardForm.setData('culture_tip_en', e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-input bg-surface-card p-3 text-sm"
                        />
                        {cardForm.errors.culture_tip_en && (
                            <p role="alert" className="mt-1 text-xs text-destructive">
                                {cardForm.errors.culture_tip_en}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                        <Button type="button" variant="outline" size="sm" onClick={closeCardModal}>
                            {t.common.cancel}
                        </Button>
                        <Button type="submit" variant="primary" size="sm" disabled={cardForm.processing}>
                            {cardForm.processing
                                ? t.common.processing
                                : editingCard
                                  ? t.languageHub.saveCardSubmit
                                  : t.languageHub.createCardSubmit}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                open={Boolean(deletingCard)}
                onOpenChange={(open) => {
                    if (!open && !deletingBusy) setDeletingCard(null);
                }}
                title={t.languageHub.deleteCardConfirmTitle}
                description={t.languageHub.deleteCardConfirmDesc}
            >
                {deletingCard && (
                    <div className="space-y-4">
                        <p className="rounded-lg border border-border-hairline bg-surface-bg px-3 py-2.5 text-sm text-ink-body">
                            “{deletingCard.phrase_id}”
                        </p>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={deletingBusy}
                                onClick={() => setDeletingCard(null)}
                            >
                                {t.common.cancel}
                            </Button>
                            <Button
                                type="button"
                                variant="danger"
                                size="sm"
                                disabled={deletingBusy}
                                onClick={confirmDeleteCard}
                            >
                                {deletingBusy ? t.common.processing : t.languageHub.deleteCardBtn}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </AppLayout>
    );
}
