<?php

namespace App\Services;

use RuntimeException;

class AiGuideException extends RuntimeException
{
    public function __construct(
        string $message,
        public readonly string $machineCode,
        public readonly int $status = 502,
        public readonly ?int $retryAfter = null,
    ) {
        parent::__construct($message);
    }
}
