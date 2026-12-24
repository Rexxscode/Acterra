<?php

namespace App\Support;

use Illuminate\Database\UniqueConstraintViolationException;

trait RetriesOnUniqueViolation
{
    /**
     * @template T
     *
     * @param  callable(): T  $callback
     * @return T
     */
    protected function retryOnUniqueViolation(callable $callback, int $attempts = 5): mixed
    {
        for ($attempt = 1; ; $attempt++) {
            try {
                return $callback();
            } catch (UniqueConstraintViolationException $e) {
                if ($attempt >= $attempts) {
                    throw $e;
                }
            }
        }
    }
}
