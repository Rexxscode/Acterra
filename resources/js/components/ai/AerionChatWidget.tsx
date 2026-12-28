import { Lock, RefreshCw, SendHorizontal, X } from 'lucide-react';
import {
    type FormEvent,
    type KeyboardEvent,
    useEffect,
    useId,
    useRef,
    useState,
} from 'react';
import { AerionMascot } from '@/components/ai/AerionMascot';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/useT';

interface AerionChatWidgetProps {
    /** Published mission slug for the page currently open, when relevant. */
    missionSlug?: string | null;
}

type ChatRole = 'user' | 'model';

interface ChatMessage {
    id: number;
    role: ChatRole;
    text: string;
    isError?: boolean;
    retryable?: boolean;
}

interface HistoryItem {
    role: ChatRole;
    text: string;
}

interface RetryState {
    message: string;
    history: HistoryItem[];
}

type ChatResult =
    | { ok: true; reply: string; remaining?: number }
    | {
          ok: false;
          status: number;
          code: string;
          message: string;
          retryable: boolean;
      };

const MAX_CHARS = 2000;
const MAX_HISTORY_SEND = 16;
const PANEL_ANIMATION_MS = 200;
const NO_RETRY_CODES = [
    'ABORTED',
    'AI_DISABLED',
    'AI_NOT_CONFIGURED',
    'AI_KEY_INVALID',
    'AI_MODEL_UNAVAILABLE',
    'AI_COOLDOWN',
    'AI_DAILY_LIMIT',
    'AI_GLOBAL_LIMIT',
    'AI_PROVIDER_RATE_LIMIT',
    'AI_PROVIDER_QUOTA',
    'AI_EMPTY_RESPONSE',
];

function wait(ms: number): Promise<void> {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function csrfToken(): string {
    if (typeof document === 'undefined') return '';

    return document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
}

function prefersReducedMotion(): boolean {
    return (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

export function AerionChatWidget({ missionSlug = null }: AerionChatWidgetProps) {
    const { t, locale } = useT();
    const baseId = useId().replace(/:/g, '');
    const panelId = `${baseId}-panel`;
    const titleId = `${baseId}-title`;
    const noteId = `${baseId}-note`;

    const [open, setOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const [retryState, setRetryState] = useState<RetryState | null>(null);

    const launcherRef = useRef<HTMLButtonElement | null>(null);
    const dialogRef = useRef<HTMLDivElement | null>(null);
    const logRef = useRef<HTMLDivElement | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const abortRef = useRef<AbortController | null>(null);
    const mountedRef = useRef(true);
    const messageIdRef = useRef(0);
    const composingRef = useRef(false);
    const closeTimerRef = useRef<number | null>(null);
    const openFramesRef = useRef<number[]>([]);

    const nextMessageId = () => {
        messageIdRef.current += 1;
        return messageIdRef.current;
    };

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
            abortRef.current?.abort();
            if (closeTimerRef.current !== null) {
                window.clearTimeout(closeTimerRef.current);
            }
            openFramesRef.current.forEach((frame) => window.cancelAnimationFrame(frame));
        };
    }, []);

    useEffect(() => {
        if (!open) return;
        const frame = window.requestAnimationFrame(() => textareaRef.current?.focus());
        return () => window.cancelAnimationFrame(frame);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const el = logRef.current;
        if (!el) return;

        if (messages.length === 0 && !sending) {
            el.scrollTop = 0;
            return;
        }

        el.scrollTop = el.scrollHeight;
    }, [messages, sending, open]);

    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
    }, [input, open]);

    const clearOpenFrames = () => {
        openFramesRef.current.forEach((frame) => window.cancelAnimationFrame(frame));
        openFramesRef.current = [];
    };

    const clearCloseTimer = () => {
        if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
    };

    const openWidget = () => {
        clearCloseTimer();
        clearOpenFrames();
        setMounted(true);

        if (prefersReducedMotion()) {
            setOpen(true);
            return;
        }

        // Paint the resting (hidden) state first so the browser animates in.
        const first = window.requestAnimationFrame(() => {
            const second = window.requestAnimationFrame(() => setOpen(true));
            openFramesRef.current.push(second);
        });
        openFramesRef.current.push(first);
    };

    const closeWidget = () => {
        clearOpenFrames();
        clearCloseTimer();
        setOpen(false);
        window.requestAnimationFrame(() => launcherRef.current?.focus());

        if (prefersReducedMotion()) {
            setMounted(false);
            return;
        }

        closeTimerRef.current = window.setTimeout(() => {
            setMounted(false);
            closeTimerRef.current = null;
        }, PANEL_ANIMATION_MS);
    };

    const toggleWidget = () => {
        if (open) {
            closeWidget();
        } else if (closeTimerRef.current !== null) {
            openWidget();
        } else if (mounted) {
            closeWidget();
        } else {
            openWidget();
        }
    };

    const postChat = async (
        payload: {
            message: string;
            history: HistoryItem[];
            locale: string;
            mission: string | null;
        },
        signal: AbortSignal,
    ): Promise<ChatResult> => {
        let response: Response;
        try {
            response = await fetch('/ai/chat', {
                method: 'POST',
                credentials: 'same-origin',
                cache: 'no-store',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: JSON.stringify(payload),
                signal,
            });
        } catch {
            if (signal.aborted) {
                return { ok: false, status: 0, code: 'ABORTED', message: '', retryable: false };
            }

            return {
                ok: false,
                status: 0,
                code: 'NETWORK',
                message: t.ai.errorNetwork,
                retryable: true,
            };
        }

        let data: unknown = null;
        try {
            data = await response.json();
        } catch {
            data = null;
        }

        const body = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;

        if (response.ok && typeof body.reply === 'string' && body.reply.trim() !== '') {
            return {
                ok: true,
                reply: body.reply,
                remaining: typeof body.remaining === 'number' ? body.remaining : undefined,
            };
        }

        const code =
            typeof body.code === 'string'
                ? body.code
                : response.ok
                  ? 'AI_EMPTY_RESPONSE'
                  : `HTTP_${response.status}`;

        let message =
            typeof body.message === 'string' && body.message.trim() !== ''
                ? body.message
                : t.ai.errorGeneric;

        if (response.status === 419) {
            message = t.ai.errorSession;
        } else if (response.status === 0) {
            message = t.ai.errorNetwork;
        }

        const blockRetry =
            NO_RETRY_CODES.includes(code) ||
            response.status === 400 ||
            response.status === 419 ||
            response.status === 422 ||
            response.status === 429;

        const retryable = !blockRetry && (response.status >= 500 || response.status === 0);

        return { ok: false, status: response.status, code, message, retryable };
    };

    const requestWithOneRetry = async (
        payload: {
            message: string;
            history: HistoryItem[];
            locale: string;
            mission: string | null;
        },
        signal: AbortSignal,
    ): Promise<ChatResult> => {
        let result = await postChat(payload, signal);

        if (!result.ok && result.retryable && !signal.aborted) {
            await wait(700);
            if (signal.aborted) {
                return { ok: false, status: 0, code: 'ABORTED', message: '', retryable: false };
            }
            result = await postChat(payload, signal);
        }

        return result;
    };

    const sendMessage = async (rawText: string, options?: { history?: HistoryItem[]; isRetry?: boolean }) => {
        const text = rawText.trim();
        if (text === '' || sending) return;

        const history =
            options?.history ??
            messages
                .filter((message) => !message.isError)
                .map((message) => ({ role: message.role, text: message.text }))
                .slice(-MAX_HISTORY_SEND);

        if (!options?.isRetry) {
            setMessages((prev) => [...prev.filter((message) => !message.isError), { id: nextMessageId(), role: 'user', text }]);
            setInput('');
        }

        setSending(true);
        setRetryState(null);

        const controller = new AbortController();
        abortRef.current = controller;

        const result = await requestWithOneRetry(
            {
                message: text,
                history,
                locale,
                mission: missionSlug,
            },
            controller.signal,
        );

        if (!mountedRef.current || controller.signal.aborted) {
            return;
        }

        if (result.ok) {
            setMessages((prev) => [
                ...prev.filter((message) => !message.isError),
                { id: nextMessageId(), role: 'model', text: result.reply },
            ]);
            setRetryState(null);
        } else if (result.code !== 'ABORTED') {
            setMessages((prev) => [
                ...prev.filter((message) => !message.isError),
                {
                    id: nextMessageId(),
                    role: 'model',
                    text: result.message,
                    isError: true,
                    retryable: result.retryable,
                },
            ]);
            setRetryState(result.retryable ? { message: text, history } : null);
        }

        setSending(false);
    };

    const handleRetry = () => {
        if (!retryState || sending) return;
        const pending = retryState;
        setMessages((prev) => prev.filter((message) => !message.isError));
        void sendMessage(pending.message, { history: pending.history, isRetry: true });
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        void sendMessage(input);
    };

    const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || composingRef.current) {
            return;
        }
        event.preventDefault();
        if (!sending) {
            void sendMessage(input);
        }
    };

    const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            closeWidget();
            return;
        }

        if (event.key !== 'Tab') return;

        const root = dialogRef.current;
        if (!root) return;

        const focusable = Array.from(
            root.querySelectorAll<HTMLElement>(
                'button:not([disabled]), textarea:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };

    const suggestions = [t.ai.suggestion1, t.ai.suggestion2, t.ai.suggestion3, t.ai.suggestion4];
    const hasConversation = messages.length > 0;
    const trimmedInput = input.trim();

    return (
        <div className="no-print">
            <button
                ref={launcherRef}
                type="button"
                onClick={toggleWidget}
                aria-expanded={open}
                aria-controls={panelId}
                aria-haspopup="dialog"
                aria-label={t.ai.launcherAria}
                title={t.ai.launcher}
                className={cn(
                    'fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-50 inline-flex h-14 w-14 items-center justify-center rounded-full border border-border-hairline bg-surface-card text-brand-navy shadow-[0_10px_30px_rgba(16,38,76,0.22)] transition-transform duration-200 hover:scale-[1.04] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100 lg:right-5 lg:bottom-5 lg:h-14 lg:w-auto lg:gap-2 lg:pr-4 lg:pl-1.5',
                    open && 'ring-2 ring-brand-blue/40',
                )}
            >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF]">
                    <AerionMascot className="h-7 w-auto" />
                </span>
                <span className="hidden text-sm font-semibold lg:inline">{t.ai.launcher}</span>
            </button>

            {mounted && (
                <>
                    <div
                        aria-hidden="true"
                        onClick={closeWidget}
                        className={cn(
                            'fixed inset-0 z-40 bg-[rgba(16,38,76,0.28)] backdrop-blur-[2px] transition-opacity duration-200 ease-out motion-reduce:transition-none',
                            open ? 'opacity-100' : 'pointer-events-none opacity-0',
                        )}
                    />
                    <div
                        ref={dialogRef}
                        id={panelId}
                        role="dialog"
                        aria-modal="true"
                        aria-hidden={!open}
                        aria-labelledby={titleId}
                        aria-describedby={noteId}
                        onKeyDown={handleDialogKeyDown}
                        className={cn(
                            'fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+9.25rem)] left-3 z-50 flex h-[min(68dvh,560px)] max-h-[calc(100dvh-11rem)] origin-bottom flex-col overflow-hidden rounded-2xl border border-border-hairline bg-surface-card shadow-[0_18px_50px_rgba(16,38,76,0.24)] transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:right-3 sm:left-auto sm:w-[min(384px,calc(100vw-1.5rem))] sm:origin-bottom-right lg:right-5 lg:bottom-[5.25rem]',
                            open ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none translate-y-3 scale-[0.97] opacity-0',
                        )}
                    >
                    <div className="flex items-center gap-2.5 bg-brand-navy-solid px-3 py-3 text-white">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white">
                            <AerionMascot className="h-7 w-auto" />
                        </span>
                        <div className="min-w-0">
                            <h2 id={titleId} className="truncate text-sm font-semibold leading-tight text-white">
                                {t.ai.title}
                            </h2>
                            <p className="truncate text-[11px] leading-tight text-white/75">{t.ai.subtitle}</p>
                        </div>
                        <button
                            type="button"
                            onClick={closeWidget}
                            aria-label={t.ai.close}
                            title={t.ai.close}
                            className="ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                    </div>

                    <p
                        id={noteId}
                        className="flex items-start gap-2 border-b border-border-hairline bg-secondary/60 px-3 py-2 text-[11px] leading-snug text-ink-muted"
                    >
                        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span>{t.ai.privacyNote}</span>
                    </p>

                    <div
                        ref={logRef}
                        role="log"
                        aria-live="polite"
                        aria-relevant="additions text"
                        aria-label={t.ai.dialogLabel}
                        className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3"
                    >
                        <div className="flex items-end gap-2">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF]">
                                <AerionMascot className="h-5 w-auto" />
                            </span>
                            <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-border-hairline bg-secondary px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words text-ink-body">
                                {t.ai.greeting}
                            </div>
                        </div>

                        {!hasConversation && !sending && (
                            <div
                                role="group"
                                aria-label={t.ai.suggestionsLabel}
                                className="flex flex-wrap gap-2 pl-9"
                            >
                                {suggestions.map((suggestion) => (
                                    <button
                                        key={suggestion}
                                        type="button"
                                        onClick={() => void sendMessage(suggestion)}
                                        className="min-h-11 rounded-xl border border-border-hairline bg-surface-card px-3 py-1.5 text-left text-xs leading-snug text-ink-body transition-colors hover:border-brand-blue hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        )}

                        {messages.map((message) =>
                            message.role === 'user' ? (
                                <div key={message.id} className="flex justify-end">
                                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-blue-solid px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words text-white">
                                        {message.text}
                                    </div>
                                </div>
                            ) : message.isError ? (
                                <div key={message.id} className="flex items-end gap-2">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF]">
                                        <AerionMascot className="h-5 w-auto" />
                                    </span>
                                    <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-status-danger-border bg-status-danger-soft px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words text-status-danger-hover">
                                        <p>{message.text}</p>
                                        {message.retryable && retryState && (
                                            <button
                                                type="button"
                                                onClick={handleRetry}
                                                disabled={sending}
                                                className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-status-danger-border bg-surface-card px-3 text-xs font-semibold text-brand-navy transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:pointer-events-none disabled:opacity-50"
                                            >
                                                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                                {t.ai.retry}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div key={message.id} className="flex items-end gap-2">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF]">
                                        <AerionMascot className="h-5 w-auto" />
                                    </span>
                                    <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-border-hairline bg-secondary px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words text-ink-body">
                                        {message.text}
                                    </div>
                                </div>
                            ),
                        )}

                        {sending && (
                            <div className="flex items-end gap-2" role="status" aria-live="polite">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF]">
                                    <AerionMascot className="h-5 w-auto" />
                                </span>
                                <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md border border-border-hairline bg-secondary px-3 py-3">
                                    <span
                                        aria-hidden="true"
                                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted motion-reduce:animate-none"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted [animation-delay:150ms] motion-reduce:animate-none"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted [animation-delay:300ms] motion-reduce:animate-none"
                                    />
                                    <span className="sr-only">{t.ai.typing}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="border-t border-border-hairline bg-surface-card px-3 pt-2 pb-3"
                    >
                        <div className="flex items-end gap-2 rounded-2xl border border-border-hairline bg-surface-bg px-3 py-1.5 focus-within:border-brand-blue focus-within:ring-2 focus-within:ring-brand-blue/20">
                            <textarea
                                ref={textareaRef}
                                rows={1}
                                value={input}
                                onChange={(event) => setInput(event.target.value.slice(0, MAX_CHARS))}
                                onKeyDown={handleTextareaKeyDown}
                                onCompositionStart={() => {
                                    composingRef.current = true;
                                }}
                                onCompositionEnd={() => {
                                    composingRef.current = false;
                                }}
                                maxLength={MAX_CHARS}
                                aria-label={t.ai.inputLabel}
                                placeholder={t.ai.inputPlaceholder}
                                className="max-h-28 min-h-11 flex-1 resize-none bg-transparent py-2 text-sm leading-relaxed text-ink-primary placeholder:text-ink-muted focus:outline-none"
                            />
                            <button
                                type="submit"
                                disabled={sending || trimmedInput === ''}
                                aria-label={t.ai.send}
                                title={t.ai.send}
                                className="mb-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue-solid text-white transition-colors hover:bg-brand-blue-solid-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:pointer-events-none disabled:opacity-45"
                            >
                                <SendHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                        </div>
                        {input.length > 1500 && (
                            <p className="mt-1 text-right text-[11px] text-ink-muted" aria-live="off">
                                {input.length}/{MAX_CHARS}
                            </p>
                        )}
                    </form>
                    </div>
                </>
            )}
        </div>
    );
}
