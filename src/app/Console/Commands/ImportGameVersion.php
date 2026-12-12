<?php

namespace App\Console\Commands;

use App\Exceptions\GameVersionImportException;
use App\Services\GameVersionImportService;
use Illuminate\Console\Command;

class ImportGameVersion extends Command
{
    protected $signature = 'game:import
        {path : Folder containing json/ and images/}
        {--number= : Version number (default: latest + 1)}
        {--dry-run : Validate and compute the diff, write nothing}';

    protected $description = 'Import a new game version (definition, blueprints, catalog data)';

    public function handle(GameVersionImportService $importer): int
    {
        try {
            $result = $importer->import(
                path: $this->argument('path'),
                number: $this->option('number') !== null
                    ? (int) $this->option('number')
                    : null,
                dryRun: (bool) $this->option('dry-run'),
            );
        } catch (GameVersionImportException $e) {
            foreach ($e->errors as $error) {
                $this->error($error);
            }

            if ($e->validationFailure) {
                $this->error(
                    count($e->errors) . ' validation error(s). Nothing was imported.'
                );
            }

            return self::FAILURE;
        }

        foreach ($result->warnings as $warning) {
            $this->warn($warning);
        }

        $this->table(
            ['What', 'Count'],
            collect($result->stats)
                ->map(fn ($value, $key) => [$key, $value])
                ->values()
                ->all(),
        );

        $this->info(
            $result->dryRun
                ? "Dry run for '{$result->name}' (#{$result->number}): nothing written."
                : "Imported '{$result->name}' (#{$result->number})."
        );

        return self::SUCCESS;
    }
}
