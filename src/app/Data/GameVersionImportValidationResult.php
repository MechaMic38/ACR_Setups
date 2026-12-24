<?php

namespace App\Data;

final readonly class GameVersionImportValidationResult
{
    public function __construct(
        public array $errors,
        public array $warnings,
    ) {}

    public function isValid(): bool
    {
        return $this->errors === [];
    }
}
