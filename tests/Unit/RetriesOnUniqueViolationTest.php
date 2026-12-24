<?php

namespace Tests\Unit;

use App\Support\RetriesOnUniqueViolation;
use Illuminate\Database\UniqueConstraintViolationException;
use PHPUnit\Framework\TestCase;
use RuntimeException;

class RetriesOnUniqueViolationTest extends TestCase
{
    private function runner(): object
    {
        return new class
        {
            use RetriesOnUniqueViolation;

            public function run(callable $callback, int $attempts = 5): mixed
            {
                return $this->retryOnUniqueViolation($callback, $attempts);
            }
        };
    }

    private function violation(): UniqueConstraintViolationException
    {
        return new UniqueConstraintViolationException(
            'sqlite',
            'insert into teams (slug) values (?)',
            ['duplicate-slug'],
            new RuntimeException('UNIQUE constraint failed'),
        );
    }

    public function test_retries_until_the_unique_violation_clears(): void
    {
        $attempts = 0;

        $result = $this->runner()->run(function () use (&$attempts): string {
            $attempts++;

            if ($attempts < 3) {
                throw $this->violation();
            }

            return 'created';
        });

        $this->assertSame('created', $result);
        $this->assertSame(3, $attempts);
    }

    public function test_rethrows_after_attempts_are_exhausted(): void
    {
        $attempts = 0;

        try {
            $this->runner()->run(function () use (&$attempts): never {
                $attempts++;

                throw $this->violation();
            }, 3);

            $this->fail('Expected unique violation to be rethrown.');
        } catch (UniqueConstraintViolationException) {
            $this->assertSame(3, $attempts);
        }
    }
}
