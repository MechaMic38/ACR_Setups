<?php

namespace App\Data;

final readonly class SetupRevisionAnalysis
{
    public function __construct(
        public array $tires,
        public array $settings,
        private bool $compatible,
        private array $reasons,
    ) {}

    public function isCompatible(): bool
    {
        return $this->compatible;
    }

    public function reasons(): array
    {
        return $this->reasons;
    }
}
