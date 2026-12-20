import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Languages, Lightbulb, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useOfflineDraft } from '@/hooks/useOfflineDraft';
import { useSpeech } from '@/hooks/useSpeech';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { PhraseCard, PhraseCategory, SharedProps } from '@/types/models';

interface LanguageHubProps {
    cards: PhraseCard[];
    masteredCount: number;
}

interface QuizQuestion {
    prompt_id: string;
    prompt_en: string;
    options: Array<{ text_id: string; text_en: string; correct: boolean }>;
    explain_id: string;
    explain_en: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
    {
        prompt_id: 'Jadwalmu minggu ini sangat padat karena ujian, tetapi teman tim dari Belanda meminta kamu mengerjakan bagian terbesar. Respons lintas budaya mana yang paling efektif?',
        prompt_en: 'Your week is packed with exams, yet a Dutch teammate asks you to take the largest section. Which cross-cultural response works best?',
        options: [
            {
                text_id: 'Bilang "nanti dicoba ya" supaya tidak menyinggung, meski kemungkinan besar terlambat.',
                text_en: 'Say "I will try later" to stay polite, even though you will likely miss the deadline.',
                correct: false,
            },
            {
                text_id: 'Jelaskan jadwal ujianmu secara jujur dan tawarkan membantu bagian yang lebih ringan.',
                text_en: 'Explain your exam schedule honestly upfront and offer to take a lighter section instead.',
                correct: true,
            },
            {
                text_id: 'Diam di grup chat sampai minggu ujian selesai.',
                text_en: 'Stay silent in the group chat until exams are over.',
                correct: false,
            },
        ],
        explain_id: 'Di budaya komunikasi langsung, penolakan jujur disertai alternatif sangat dihargai karena menjaga kepercayaan jadwal tim.',
        explain_en: 'In direct communication cultures, an honest refusal paired with an alternative protects team trust far better than vague promises.',
    },
    {
        prompt_id: 'Saat rapat daring lintas negara, satu anggota yang bahasa utamanya bukan Inggris tampak diam. Apa langkah kepemimpinan inklusif terbaik?',
        prompt_en: 'During an international online sync, a second-language teammate stays quiet. What is the strongest inclusive leadership move?',
        options: [
            {
                text_id: 'Tanyakan apakah ada yang belum sempat berbagi ide, lalu beri jeda hening 5 detik sebelum lanjut.',
                text_en: 'Ask if anyone has not shared yet, and pause 5 full seconds so they have time to formulate a reply.',
                correct: true,
            },
            {
                text_id: 'Langsung bagi tugas tanpa bertanya agar rapat cepat selesai.',
                text_en: 'Assign tasks immediately without asking so the meeting ends faster.',
                correct: false,
            },
            {
                text_id: 'Minta dia berbicara panjang lebar di awal rapat tanpa persiapan.',
                text_en: 'Put them on the spot for a long speech without notice.',
                correct: false,
            },
        ],
        explain_id: 'Jeda 5 detik memberi ruang aman bagi penutur bahasa kedua untuk menyusun kalimat tanpa tekanan.',
        explain_en: 'A calm 5-second pause gives non-native speakers safe space to organize their thoughts.',
    },
    {
        prompt_id: 'Kamu melihat tombol pada desain teman timmu terlalu kecil di layar ponsel. Bagaimana menyampaikan masukan agar tetap kolaboratif?',
        prompt_en: 'You notice a button in your teammate’s design is too small on phones. How should you phrase the feedback?',
        options: [
            {
                text_id: '"Desainmu salah, tombolnya kekecilan."',
                text_en: '"Your design is wrong, this button is too tiny."',
                correct: false,
            },
            {
                text_id: 'Apresiasi bagian yang sudah kuat, lalu kaitkan saran dengan pengalaman pengguna ponsel.',
                text_en: 'Appreciate what works well first, then anchor the suggestion to the mobile user experience.',
                correct: true,
            },
            {
                text_id: 'Ubah desainnya diam-diam tanpa memberi tahu.',
                text_en: 'Change their design silently without telling them.',
                correct: false,
            },
        ],
        explain_id: 'Mengaitkan saran pada pengguna—bukan menyerang pribadi—menjaga harmoni di budaya langsung maupun tidak langsung.',
        explain_en: 'Anchoring critique to user needs rather than the person works respectfully across every culture.',
    },
];

export default function LanguageHubIndex({ cards }: LanguageHubProps) {
    const { auth } = usePage<SharedProps>().props;
    const { t, pick } = useT();
    const { speak, speakingKey, isSupported } = useSpeech();

    const [activeCategory, setActiveCategory] = useState<'all' | PhraseCategory>('all');
    const { value: guestMastered, setValue: setGuestMastered } = useOfflineDraft<number[]>(
        'acterra_guest_phrases',
        [],
    );

    // Quick 3-question quiz state
    const [quizStep, setQuizStep] = useState<number | null>(null);
    const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
    const [quizScore, setQuizScore] = useState(0);

    const isCardMastered = (card: PhraseCard) =>
        auth.user ? Boolean(card.is_mastered) : guestMastered.includes(card.id);

    const totalMastered = cards.filter(isCardMastered).length;
    const visibleCards = activeCategory === 'all' ? cards : cards.filter((c) => c.category === activeCategory);

    const toggleMaster = (card: PhraseCard) => {
        if (auth.user) {
            router.post(`/language-hub/${card.id}/master`, {}, { preserveScroll: true });
            return;
        }
        if (guestMastered.includes(card.id)) {
            setGuestMastered(guestMastered.filter((id) => id !== card.id));
        } else {
            setGuestMastered([...guestMastered, card.id]);
        }
    };

    const categoryLabels: Record<PhraseCategory, string> = {
        ice_breaker: t.languageHub.catIceBreaker,
        collaboration: t.languageHub.catCollaboration,
        polite_feedback: t.languageHub.catPoliteFeedback,
        daily: t.languageHub.catDaily,
    };

    const startQuiz = () => {
        setQuizStep(0);
        setSelectedIdx(null);
        setQuizScore(0);
    };

    const chooseOption = (idx: number) => {
        if (quizStep === null || selectedIdx !== null) return;
        setSelectedIdx(idx);
        if (QUIZ_QUESTIONS[quizStep].options[idx].correct) {
            setQuizScore((prev) => prev + 1);
        }
    };

    const nextQuestion = () => {
        if (quizStep === null) return;
        if (quizStep + 1 >= QUIZ_QUESTIONS.length) {
            setQuizStep(QUIZ_QUESTIONS.length);
        } else {
            setQuizStep(quizStep + 1);
            setSelectedIdx(null);
        }
    };

    return (
        <AppLayout>
            <Head title={t.languageHub.title} />

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="font-display text-3xl font-extrabold text-brand-navy">
                            {t.languageHub.title}
                        </h1>
                        <p className="mt-1.5 text-sm text-ink-muted">{t.languageHub.subtitle}</p>
                    </div>
                    <div className="inline-flex items-center gap-3 rounded-xl border border-border-hairline bg-surface-card px-4 py-2.5">
                        <Languages className="h-5 w-5 text-status-teal" aria-hidden="true" />
                        <div>
                            <div className="font-mono text-base font-bold text-brand-navy tabular-nums">
                                {totalMastered} / {cards.length}
                            </div>
                            <div className="text-[11px] font-medium text-ink-muted">{t.languageHub.masteredCount}</div>
                        </div>
                    </div>
                </header>

                {/* Category Filter Tabs */}
                <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Phrase categories">
                    {(['all', 'ice_breaker', 'collaboration', 'polite_feedback', 'daily'] as const).map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            role="tab"
                            aria-selected={activeCategory === cat}
                            onClick={() => setActiveCategory(cat)}
                            className={cn(
                                'min-h-[44px] rounded-full px-4 text-xs font-semibold transition-colors md:min-h-[38px] cursor-pointer',
                                activeCategory === cat
                                    ? 'bg-brand-navy text-white'
                                    : 'border border-border-hairline bg-surface-card text-ink-body hover:bg-secondary',
                            )}
                        >
                            {cat === 'all' ? t.common.all : categoryLabels[cat]}
                        </button>
                    ))}
                </div>

                {/* Phrase & Culture Cards Grid */}
                <section className="mt-6 grid gap-4 md:grid-cols-2" aria-label="Phrase and Culture Deck">
                    {visibleCards.map((card) => {
                        const mastered = isCardMastered(card);
                        return (
                            <article
                                key={card.id}
                                className={cn(
                                    'flex flex-col justify-between rounded-xl border bg-surface-card p-5 transition-colors',
                                    mastered ? 'border-emerald-300' : 'border-border-hairline',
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

                                    <p className="mt-3 text-base leading-snug font-bold text-brand-navy">
                                        “{card.phrase_id}”
                                    </p>
                                    <p className="mt-1.5 text-sm leading-snug font-semibold text-brand-blue">
                                        “{card.phrase_en}”
                                    </p>
                                    <p className="mt-1.5 font-mono text-[11px] text-ink-muted">
                                        /{card.pronunciation_hint}/
                                    </p>

                                    <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                                        <span className="font-semibold text-brand-navy">{t.languageHub.contextLabel}:</span>{' '}
                                        {pick(card.context_id, card.context_en)}
                                    </p>

                                    <div className="mt-3 rounded-lg bg-accent-amber-soft/65 p-3">
                                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-amber-ink">
                                            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                                            {t.languageHub.cultureTipLabel}
                                        </div>
                                        <p className="mt-1 text-xs leading-relaxed text-brand-navy">
                                            {pick(card.culture_tip_id, card.culture_tip_en)}
                                        </p>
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
                                        onClick={() => toggleMaster(card)}
                                    >
                                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        {mastered ? t.languageHub.masteredBadge : t.languageHub.markMastered}
                                    </Button>
                                </div>
                            </article>
                        );
                    })}
                </section>

                {/* Quick 3-Question Cultural Context Quiz */}
                <section className="mt-10 rounded-xl border border-brand-navy bg-brand-navy p-6 text-white sm:p-8">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 font-display text-xl font-extrabold">
                                <Sparkles className="h-5 w-5 text-accent-amber" aria-hidden="true" />
                                {t.languageHub.quizTitle}
                            </div>
                            <p className="mt-1 text-sm text-slate-300">{t.languageHub.quizSubtitle}</p>
                        </div>
                        {quizStep === null && (
                            <Button type="button" variant="amber" onClick={startQuiz}>
                                {t.languageHub.quizStart}
                            </Button>
                        )}
                    </div>

                    {quizStep !== null && quizStep < QUIZ_QUESTIONS.length && (
                        <div className="mt-6 border-t border-white/15 pt-6">
                            <span className="font-mono text-xs font-semibold text-accent-amber">
                                0{quizStep + 1} / 0{QUIZ_QUESTIONS.length}
                            </span>
                            <p className="mt-2 text-base font-semibold text-white">
                                {pick(QUIZ_QUESTIONS[quizStep].prompt_id, QUIZ_QUESTIONS[quizStep].prompt_en)}
                            </p>

                            <div className="mt-4 space-y-2.5">
                                {QUIZ_QUESTIONS[quizStep].options.map((opt, idx) => {
                                    const picked = selectedIdx === idx;
                                    const revealed = selectedIdx !== null;
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            disabled={revealed}
                                            onClick={() => chooseOption(idx)}
                                            className={cn(
                                                'w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer',
                                                !revealed && 'border-white/15 bg-white/8 hover:bg-white/15',
                                                revealed && opt.correct && 'border-emerald-400 bg-emerald-500/20 font-semibold text-white',
                                                revealed && picked && !opt.correct && 'border-red-400 bg-red-500/20 text-white',
                                                revealed && !picked && !opt.correct && 'border-white/10 bg-white/5 opacity-60',
                                            )}
                                        >
                                            {pick(opt.text_id, opt.text_en)}
                                        </button>
                                    );
                                })}
                            </div>

                            {selectedIdx !== null && (
                                <div className="mt-4 flex flex-col justify-between gap-3 rounded-lg bg-white/10 p-4 sm:flex-row sm:items-center">
                                    <p className="text-xs leading-relaxed text-slate-100">
                                        <strong>
                                            {QUIZ_QUESTIONS[quizStep].options[selectedIdx].correct
                                                ? t.languageHub.quizCorrect
                                                : t.languageHub.quizWrong}
                                        </strong>{' '}
                                        {pick(QUIZ_QUESTIONS[quizStep].explain_id, QUIZ_QUESTIONS[quizStep].explain_en)}
                                    </p>
                                    <Button type="button" variant="amber" size="sm" onClick={nextQuestion} className="shrink-0">
                                        {quizStep + 1 === QUIZ_QUESTIONS.length ? t.languageHub.quizDone : t.common.next}
                                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}

                    {quizStep === QUIZ_QUESTIONS.length && (
                        <div className="mt-6 flex flex-col justify-between gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center">
                            <div>
                                <p className="text-sm text-slate-300">{t.languageHub.quizDone}</p>
                                <p className="font-mono text-3xl font-bold text-accent-amber tabular-nums">
                                    {quizScore} / {QUIZ_QUESTIONS.length}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button type="button" variant="outline" size="sm" onClick={startQuiz}>
                                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                    {t.languageHub.quizRetry}
                                </Button>
                                <Button asChild variant="amber" size="sm">
                                    <Link href="/missions/master-five-cross-culture-phrases">
                                        {t.missions.openMission} (ACT-LANG-01)
                                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
