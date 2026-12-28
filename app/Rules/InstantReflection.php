<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class InstantReflection implements ValidationRule
{
    public function __construct(private readonly string $message) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value)) {
            return;
        }

        $text = trim($value);
        $words = preg_split('/\s+/u', $text, -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $wordCount = count($words);

        if ($wordCount < 8) {
            $fail($this->message);

            return;
        }

        if (preg_match('/(.)\1{3,}/u', $text) === 1) {
            $fail($this->message);

            return;
        }

        $alnum = preg_replace('/[^\p{L}\p{N}]/u', '', $text) ?? '';
        $chars = mb_str_split($alnum);
        $charCount = count($chars);

        if ($charCount >= 8 && count(array_unique($chars)) / $charCount < 0.25) {
            $fail($this->message);

            return;
        }

        $uniqueWords = count(array_unique(array_map(
            fn (string $word): string => mb_strtolower($word),
            $words,
        )));

        if ($wordCount >= 8 && $uniqueWords < 4) {
            $fail($this->message);
        }
    }
}
