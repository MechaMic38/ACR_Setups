<?php

namespace App\Data;

final readonly class SetupCompatibilityResult
{
    public function __construct(
        public array $reasons = [],
    ) {}

    public function isCompatible(): bool
    {
        return $this->reasons === [];
    }
}
