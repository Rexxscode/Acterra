<?php

namespace App\Services;

use App\Ai\Agents\AerionAgent;
use App\Models\User;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Laravel\Ai\Exceptions\InsufficientCreditsException;
use Laravel\Ai\Exceptions\InvalidApiKeyException;
use Laravel\Ai\Exceptions\ProviderConnectionException;
use Laravel\Ai\Exceptions\ProviderOverloadedException;
use Laravel\Ai\Exceptions\RateLimitedException;
use Laravel\Ai\Messages\AssistantMessage;
use Laravel\Ai\Messages\UserMessage;
use Throwable;

class AiGuideService
{
    /**
     * Friendly, localized messages keyed by machine code.
     *
     * @var array<string, array{id: string, en: string}>
     */
    private const MESSAGES = [
        'AI_DISABLED' => [
            'id' => 'Aerion sedang dimatikan sementara. Coba lagi nanti ya.',
            'en' => 'Aerion is taking a short break. Please try again later.',
        ],
        'AI_NOT_CONFIGURED' => [
            'id' => 'Aerion belum dikonfigurasi. Minta pengelola mengisi GEMINI_API_KEY di server.',
            'en' => 'Aerion is not configured yet. Ask the site manager to set GEMINI_API_KEY on the server.',
        ],
        'AI_COOLDOWN' => [
            'id' => 'Tunggu {seconds} detik sebelum bertanya lagi ya.',
            'en' => 'Please wait {seconds} seconds before asking again.',
        ],
        'AI_DAILY_LIMIT' => [
            'id' => 'Kuota Aerion harianmu sudah habis ({limit}/hari). Coba lagi besok ya.',
            'en' => 'Your daily Aerion quota is used up ({limit}/day). Try again tomorrow.',
        ],
        'AI_GUEST_LIMIT' => [
            'id' => 'Kuota Aerion untuk tamu sudah habis ({limit}/hari). Masuk untuk kuota penuh ya.',
            'en' => 'Guest Aerion quota is used up ({limit}/day). Sign in for the full quota.',
        ],
        'AI_GLOBAL_LIMIT' => [
            'id' => 'Aerion sedang ramai hari ini. Coba lagi besok ya.',
            'en' => 'Aerion is very busy today. Please try again tomorrow.',
        ],
        'AI_BUSY' => [
            'id' => 'Aerion masih memproses pertanyaanmu. Coba lagi sebentar.',
            'en' => 'Aerion is still processing your question. Please try again in a moment.',
        ],
        'AI_EMPTY_RESPONSE' => [
            'id' => 'Maaf, Aerion belum mendapat jawaban. Coba tanyakan dengan kalimat lain ya.',
            'en' => 'Sorry, Aerion did not get an answer. Try asking in a different way.',
        ],
        'AI_KEY_INVALID' => [
            'id' => 'Kunci API Gemini ditolak. Minta pengelola memeriksa GEMINI_API_KEY di server.',
            'en' => 'The Gemini API key was rejected. Ask the site manager to check GEMINI_API_KEY on the server.',
        ],
        'AI_MODEL_UNAVAILABLE' => [
            'id' => 'Model AI tidak tersedia. Minta pengelola memeriksa GEMINI_MODEL.',
            'en' => 'The AI model is unavailable. Ask the site manager to check GEMINI_MODEL.',
        ],
        'AI_PROVIDER_RATE_LIMIT' => [
            'id' => 'Limit Google Gemini sedang tercapai. Coba lagi sebentar ya.',
            'en' => 'Google Gemini is rate-limiting requests right now. Please try again shortly.',
        ],
        'AI_PROVIDER_BUSY' => [
            'id' => 'Layanan AI sedang sibuk. Coba lagi sebentar ya.',
            'en' => 'The AI service is busy right now. Please try again shortly.',
        ],
        'AI_PROVIDER_QUOTA' => [
            'id' => 'Kuota layanan AI sedang habis. Coba lagi nanti ya.',
            'en' => 'The AI service quota is exhausted. Please try again later.',
        ],
        'AI_TIMEOUT' => [
            'id' => 'Koneksi ke Aerion terlalu lama. Periksa internet lalu coba lagi.',
            'en' => 'The connection to Aerion timed out. Check your internet and try again.',
        ],
        'AI_NETWORK' => [
            'id' => 'Aerion tidak bisa terhubung ke layanan AI. Coba lagi sebentar.',
            'en' => 'Aerion could not reach the AI service. Please try again shortly.',
        ],
        'AI_PROVIDER_ERROR' => [
            'id' => 'Aerion sedang mengalami gangguan. Coba lagi sebentar ya.',
            'en' => 'Aerion ran into a problem. Please try again shortly.',
        ],
    ];

    public function message(string $code, string $locale = 'id', array $replace = []): string
    {
        $language = $locale === 'en' ? 'en' : 'id';
        $template = self::MESSAGES[$code][$language] ?? self::MESSAGES['AI_PROVIDER_ERROR'][$language];

        foreach ($replace as $key => $value) {
            $template = str_replace('{'.$key.'}', (string) $value, $template);
        }

        return $template;
    }

    public function provider(): string
    {
        return (string) config('ai_guide.provider', 'gemini');
    }

    public function configured(): bool
    {
        return filled(config('ai.providers.'.$this->provider().'.key'))
            && filled(config('ai_guide.model'));
    }

    /**
     * Ask Aerion for an answer. Throws AiGuideException on any provider failure
     * so the controller can roll back the quota reservation.
     *
     * @param  array<int, array{role?: string, text?: string}>  $history
     * @param  array<string, mixed>|null  $missionContext
     *
     * @throws AiGuideException
     */
    public function answer(
        string $message,
        array $history,
        string $locale,
        ?array $missionContext,
        ?User $user,
        string $actorKey,
    ): string {
        $language = $locale === 'en' ? 'en' : 'id';
        $provider = $this->provider();
        $model = (string) config('ai_guide.model', 'gemini-3.8-flash');

        if (! $this->configured()) {
            throw new AiGuideException($this->message('AI_NOT_CONFIGURED', $language), 'AI_NOT_CONFIGURED', 503);
        }

        $window = max(1, (int) config('ai_guide.history_window', 8));
        $historySlice = array_slice($history, -$window);
        $normalizedMessage = mb_strtolower(trim($message));

        $cacheMinutes = max(0, (int) config('ai_guide.cache_minutes', 60));
        $cacheKey = null;

        if ($cacheMinutes > 0) {
            // Cache is scoped per actor, locale, mission context, and history so
            // personalised tool answers can never leak to another visitor.
            $fingerprint = hash('sha256', (string) json_encode([
                'actor' => $actorKey,
                'locale' => $language,
                'mission' => $missionContext['slug'] ?? '',
                'message' => $normalizedMessage,
                'history' => array_map(
                    fn ($item): array => [
                        (string) ($item['role'] ?? 'user'),
                        mb_substr((string) ($item['text'] ?? ''), 0, (int) config('ai_guide.max_message_chars', 2000)),
                    ],
                    $historySlice,
                ),
                'provider' => $provider,
                'model' => $model,
            ]));
            $cacheKey = 'ai-guide:answer:'.$fingerprint;
            $cached = Cache::get($cacheKey);
            if (is_string($cached) && $cached !== '') {
                return $cached;
            }
        }

        $messages = [];
        foreach ($historySlice as $item) {
            $text = trim(mb_substr((string) ($item['text'] ?? ''), 0, (int) config('ai_guide.max_message_chars', 2000)));
            if ($text === '') {
                continue;
            }

            $messages[] = ($item['role'] ?? 'user') === 'model'
                ? new AssistantMessage($text)
                : new UserMessage($text);
        }

        try {
            $agent = new AerionAgent(user: $user, locale: $language, missionContext: $missionContext);
            if ($messages !== []) {
                $agent->withMessages($messages);
            }

            $response = $agent->prompt(
                mb_substr(trim($message), 0, (int) config('ai_guide.max_message_chars', 2000)),
                provider: $provider,
                model: $model,
                timeout: (int) config('ai_guide.timeout_seconds', 30),
            );

            $text = trim((string) ($response->text ?? ''));
            if ($text === '') {
                throw new AiGuideException($this->message('AI_EMPTY_RESPONSE', $language), 'AI_EMPTY_RESPONSE', 502);
            }

            $clean = $this->cleanMarkdown($text);
            if ($cacheKey !== null) {
                Cache::put($cacheKey, $clean, now()->addMinutes($cacheMinutes));
            }

            return $clean;
        } catch (AiGuideException $e) {
            throw $e;
        } catch (Throwable $e) {
            [$code, $status] = $this->mapError($e, $model);

            Log::warning('ai_guide.failed', [
                'code' => $code,
                'provider' => $provider,
                'model' => $model,
                'error' => mb_substr($e->getMessage(), 0, 300),
            ]);

            throw new AiGuideException($this->message($code, $language), $code, $status);
        }
    }

    /**
     * @return array{0: string, 1: int}
     */
    private function mapError(Throwable $e, string $model): array
    {
        $raw = mb_strtolower($e->getMessage().' '.$e::class);

        if ($e instanceof RequestException) {
            try {
                if ($e->response) {
                    $raw .= ' '.mb_strtolower((string) $e->response->body());
                }
            } catch (Throwable) {
                // Ignore unreadable response bodies.
            }
        }

        if ($e->getPrevious()) {
            $raw .= ' '.mb_strtolower($e->getPrevious()->getMessage());
        }

        $has = static function (string ...$needles) use ($raw): bool {
            foreach ($needles as $needle) {
                if (str_contains($raw, $needle)) {
                    return true;
                }
            }

            return false;
        };

        if ($e instanceof InvalidApiKeyException
            || $has('401', '403', 'unauthenticated', 'api_key_invalid', 'access_token_type_unsupported', 'permission_denied', 'api key not valid', 'unregistered callers', 'reported as leaked')) {
            return ['AI_KEY_INVALID', 502];
        }

        if ($e instanceof RateLimitedException
            || $has('429', 'resource_exhausted', 'quota exceeded', 'rate limit', 'too many requests')) {
            return ['AI_PROVIDER_RATE_LIMIT', 429];
        }

        if ($e instanceof ProviderOverloadedException) {
            return ['AI_PROVIDER_BUSY', 503];
        }

        if ($e instanceof InsufficientCreditsException) {
            return ['AI_PROVIDER_QUOTA', 503];
        }

        if ($has('timeout', 'timed out', 'curl error 28', 'connection timed out')) {
            return ['AI_TIMEOUT', 504];
        }

        if ($e instanceof ProviderConnectionException
            || $has('could not resolve', 'failed to connect', 'connection refused', 'network')) {
            return ['AI_NETWORK', 502];
        }

        if ($has('404', 'not_found', 'not found', 'is not found', 'unknown model', 'model not found')) {
            return ['AI_MODEL_UNAVAILABLE', 502];
        }

        return ['AI_PROVIDER_ERROR', 502];
    }

    /**
     * Remove leftover markdown decoration so replies display cleanly as plain text.
     */
    private function cleanMarkdown(string $text): string
    {
        $text = preg_replace('/```(\w*)\n?(.*?)```/s', '$2', $text) ?? $text;
        $text = preg_replace('/\*\*(.*?)\*\*/s', '$1', $text) ?? $text;
        $text = preg_replace('/__(.*?)__/s', '$1', $text) ?? $text;
        $text = preg_replace('/`([^`]*)`/', '$1', $text) ?? $text;
        $text = preg_replace('/^#{1,6}\s*/m', '', $text) ?? $text;
        $text = preg_replace('/\[([^\]]+)\]\(([^)]+)\)/', '$1 ($2)', $text) ?? $text;
        $text = str_replace(['**', '__', '~~'], '', $text);
        $text = preg_replace("/\n{3,}/", "\n\n", trim($text)) ?? trim($text);

        return $text;
    }
}
