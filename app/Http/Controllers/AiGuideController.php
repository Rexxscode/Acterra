<?php

namespace App\Http\Controllers;

use App\Models\Mission;
use App\Services\AiGuideException;
use App\Services\AiGuideService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

class AiGuideController extends Controller
{
    public function chat(Request $request, AiGuideService $guide): JsonResponse
    {
        $maxMessage = (int) config('ai_guide.max_message_chars', 2000);
        $maxHistory = (int) config('ai_guide.max_history', 20);

        $data = $request->validate([
            'message' => ['required', 'string', 'max:'.$maxMessage],
            'history' => ['nullable', 'array', 'max:'.$maxHistory],
            'history.*.role' => ['nullable', 'in:user,model'],
            'history.*.text' => ['nullable', 'string', 'max:'.$maxMessage],
            'locale' => ['nullable', 'in:id,en'],
            'mission' => [
                'nullable',
                'string',
                Rule::exists('missions', 'slug')->where('status', 'published'),
            ],
        ]);

        $locale = ($data['locale'] ?? null) === 'en'
            ? 'en'
            : (($data['locale'] ?? null) === 'id' ? 'id' : (app()->getLocale() === 'en' ? 'en' : 'id'));

        if (! config('ai_guide.enabled', true)) {
            return $this->error('AI_DISABLED', $guide->message('AI_DISABLED', $locale), 503);
        }

        if (! $guide->configured()) {
            return $this->error('AI_NOT_CONFIGURED', $guide->message('AI_NOT_CONFIGURED', $locale), 503);
        }

        $isGuest = $request->user() === null;
        $actorKey = $this->actorKey($request);
        $cooldown = max(0, (int) config('ai_guide.cooldown_seconds', 10));
        $dailyPerActor = $isGuest
            ? max(1, (int) config('ai_guide.guest_daily_per_actor', 10))
            : max(1, (int) config('ai_guide.daily_per_actor', 30));
        $dailyGlobal = max(1, (int) config('ai_guide.daily_global', 500));

        $today = now()->toDateString();
        $quotaKey = 'ai-guide:quota:'.$actorKey.':'.$today;
        $globalKey = 'ai-guide:global:'.$today;
        $cooldownKey = 'ai-guide:cooldown:'.$actorKey;
        $lockKey = 'ai-guide:lock:'.$actorKey;

        $lock = Cache::lock($lockKey, 10);
        if (! $lock->get()) {
            return $this->error('AI_BUSY', $guide->message('AI_BUSY', $locale), 429);
        }

        $reserved = false;
        $rejection = null;

        try {
            if ($cooldown > 0 && ($until = Cache::get($cooldownKey)) !== null) {
                $retryAfter = max(1, (int) $until - now()->timestamp);
                $rejection = [
                    'AI_COOLDOWN',
                    $guide->message('AI_COOLDOWN', $locale, ['seconds' => $retryAfter]),
                    429,
                    ['retry_after' => $retryAfter],
                ];
            } elseif (($used = (int) Cache::get($quotaKey, 0)) >= $dailyPerActor) {
                $limitCode = $isGuest ? 'AI_GUEST_LIMIT' : 'AI_DAILY_LIMIT';
                $rejection = [
                    $limitCode,
                    $guide->message($limitCode, $locale, ['limit' => $dailyPerActor]),
                    429,
                    [],
                ];
            } else {
                $endOfDay = now()->endOfDay();

                Cache::add($globalKey, 0, $endOfDay);
                $globalUsed = Cache::increment($globalKey);
                if (! is_numeric($globalUsed)) {
                    Cache::put($globalKey, 1, $endOfDay);
                    $globalUsed = 1;
                }
                $globalUsed = (int) $globalUsed;

                if ($globalUsed > $dailyGlobal) {
                    Cache::decrement($globalKey);
                    $rejection = [
                        'AI_GLOBAL_LIMIT',
                        $guide->message('AI_GLOBAL_LIMIT', $locale),
                        429,
                        [],
                    ];
                } else {
                    Cache::put($quotaKey, $used + 1, $endOfDay);
                    if ($cooldown > 0) {
                        Cache::put($cooldownKey, now()->addSeconds($cooldown)->timestamp, now()->addSeconds($cooldown));
                    }
                    $reserved = true;
                }
            }
        } finally {
            $lock->release();
        }

        if ($rejection !== null) {
            return $this->error($rejection[0], $rejection[1], $rejection[2], $rejection[3]);
        }

        $missionContext = $this->missionContext($data['mission'] ?? null, $locale);

        try {
            $reply = $guide->answer(
                message: $data['message'],
                history: $data['history'] ?? [],
                locale: $locale,
                missionContext: $missionContext,
                user: $request->user(),
                actorKey: $actorKey,
            );
        } catch (AiGuideException $e) {
            if ($reserved) {
                $this->rollbackReservation($quotaKey, $globalKey, $cooldownKey);
            }

            return $this->error($e->machineCode, $e->getMessage(), $e->status, [
                'retry_after' => $e->retryAfter,
            ]);
        }

        $remaining = max(0, $dailyPerActor - (int) Cache::get($quotaKey, 0));

        return response()
            ->json(['reply' => $reply, 'remaining' => $remaining])
            ->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    private function actorKey(Request $request): string
    {
        $user = $request->user();
        if ($user) {
            return 'user:'.$user->id;
        }

        $sessionId = $request->hasSession() ? $request->session()->getId() : '';

        return 'guest:'.hash('sha256', $sessionId.'|'.$request->ip().'|'.(string) $request->userAgent());
    }

    /**
     * @return array<string, mixed>|null
     */
    private function missionContext(?string $slug, string $locale): ?array
    {
        if (! is_string($slug) || $slug === '') {
            return null;
        }

        $mission = Mission::query()
            ->where('slug', $slug)
            ->where('status', 'published')
            ->with('steps')
            ->first();

        if (! $mission) {
            return null;
        }

        return [
            'slug' => $mission->slug,
            'title' => $locale === 'en' ? $mission->title_en : $mission->title_id,
            'summary' => $locale === 'en' ? $mission->summary_en : $mission->summary_id,
            'category' => $mission->category,
            'difficulty' => $mission->difficulty,
            'estimated_minutes' => $mission->estimated_minutes,
            'points' => $mission->points,
            'verification_mode' => $mission->verification_mode,
            'steps' => $mission->steps
                ->take(6)
                ->map(fn ($step): string => $locale === 'en' ? $step->text_en : $step->text_id)
                ->values()
                ->all(),
        ];
    }

    private function rollbackReservation(string $quotaKey, string $globalKey, string $cooldownKey): void
    {
        if ((int) Cache::get($quotaKey, 0) > 0) {
            Cache::decrement($quotaKey);
        }
        if ((int) Cache::get($globalKey, 0) > 0) {
            Cache::decrement($globalKey);
        }
        Cache::forget($cooldownKey);
    }

    /**
     * @param  array<string, mixed>  $extra
     */
    private function error(string $code, string $message, int $status, array $extra = []): JsonResponse
    {
        $extra = array_filter($extra, static fn ($value): bool => $value !== null);
        $headers = ['Cache-Control' => 'no-store, private'];
        if (isset($extra['retry_after'])) {
            $headers['Retry-After'] = (string) $extra['retry_after'];
        }

        return response()
            ->json(['message' => $message, 'code' => $code] + $extra, $status)
            ->withHeaders($headers);
    }
}
