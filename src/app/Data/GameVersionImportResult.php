<?php

namespace App\Data;

final readonly class GameVersionImportResult
{
    public function __construct(
        public string $name,
        public int $number,
        public bool $dryRun,
        public array $stats,
        public array $warnings = [],
    ) {}
}
