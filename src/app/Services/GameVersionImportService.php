<?php

namespace App\Services;

use App\Data\GameVersionImportResult;
use App\Exceptions\DryRunRollbackException;
use App\Exceptions\GameVersionImportException;
use App\Models\Category;
use App\Models\GameVersion;
use App\Models\Location;
use App\Models\Manufacturer;
use App\Models\Setup;
use App\Models\SetupBlueprint;
use App\Models\SetupDefinition;
use App\Models\SetupPreset;
use App\Models\Tire;
use App\Models\Vehicle;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class GameVersionImportService extends Service
{
    public function __construct(
        private readonly GameVersionImportValidator $validator,
        private readonly SetupCompatibilityService $compatibilityService,
    ) {}

    public function import(
        string $path,
        ?int $number = null,
        bool $dryRun = false,
    ): GameVersionImportResult {
        // 1. Resolve the import directory.
        $base = rtrim($path, '/\\');

        // 2. Load the imported data.
        try {
            $data = $this->load($base);
        } catch (Throwable $e) {
            throw new GameVersionImportException(
                errors: [$e->getMessage()],
                previous: $e,
            );
        }

        // 3. Validate the imported data.
        $validation = $this->validator->validate($data, $base);

        if (! $validation->isValid()) {
            throw new GameVersionImportException(
                errors: $validation->errors,
                validationFailure: true,
            );
        }

        $warnings = $validation->warnings;

        // 4. Resolve the version number.
        $name = $data['version']['name'];

        // Preserve the original command's behaviour.
        $number = $number ?: ((GameVersion::max('number') ?? 0) + 1);

        // Check for duplicates.
        if (
            GameVersion::where('name', $name)
                ->orWhere('number', $number)
                ->exists()
        ) {
            throw new GameVersionImportException([
                "Game version '{$name}' / number {$number} already exists.",
            ]);
        }

        // 5. Apply the import transactionally.
        try {
            $stats = DB::connection('mongodb')->transaction(
                function () use ($data, $number, $name, $base, $dryRun) {
                    $stats = $this->apply(
                        $data,
                        $number,
                        $name,
                        $base,
                        $dryRun,
                    );

                    if ($dryRun) {
                        throw new DryRunRollbackException($stats);
                    }

                    return $stats;
                }
            );
        } catch (DryRunRollbackException $e) {
            // The transaction was rolled back, but we retain its statistics.
            $stats = $e->stats;
        }

        // 6. Invalidate caches only after a successful real import.
        if (! $dryRun) {
            Cache::forget('current_game_version');
            Cache::forget('current_blueprint_ids');
        }

        return new GameVersionImportResult(
            name: $name,
            number: $number,
            dryRun: $dryRun,
            stats: $stats,
            warnings: $warnings,
        );
    }

    /** Image fields per model => name of the model constant holding the storage directory. */
    private const IMAGE_FIELDS = [
        Manufacturer::class => ['img_path' => 'STORAGE_IMG_PATH'],
        Vehicle::class      => ['img_path' => 'STORAGE_IMG_PATH'],
        Location::class     => [
            'img_banner_path' => 'STORAGE_IMG_BANNER_PATH',
            'img_bg_path'     => 'STORAGE_IMG_BG_PATH',
        ],
    ];

    // ------------------------------------------------------------------ load

    private function load(string $base): array
    {
        $read = function (string $rel) use ($base) {
            $file = "{$base}/json/{$rel}";
            if (! is_file($file)) {
                throw new RuntimeException("Missing file: {$file}");
            }
            return json_decode(file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
        };

        $version  = $read('game_version.json');
        $vehicles = $this->stringIds($read('vehicles.json'), ['_id', 'category_id', 'manufacturer_id']);

        $blueprints = [];
        $presets    = [];
        foreach ($vehicles as $v) {
            $blueprints[$v['_id']] = $read($v['setup_blueprint_path']);
            $presets[$v['_id']]    = $read($v['setup_presets_path']);
        }

        return [
            'version'       => $version,
            'definition'    => $read($version['setup_definition_path']),
            'manufacturers' => $this->stringIds($read('manufacturers.json'), ['_id']),
            'categories'    => $this->stringIds($read('categories.json'), ['_id']),
            'tires'         => $this->stringIds($read('tires.json'), ['_id']),
            'locations'     => $this->stringIds($read('locations.json'), ['_id']),
            'vehicles'      => $vehicles,
            'blueprints'    => $blueprints,
            'presets'       => $presets,
        ];
    }

    private function stringIds(array $rows, array $fields): array
    {
        foreach ($rows as &$row) {
            foreach ($fields as $field) {
                if (isset($row[$field])) {
                    $row[$field] = (string) $row[$field];
                }
            }
        }

        unset($row);

        return $rows;
    }

    // ----------------------------------------------------------------- apply

    private function apply(
        array $data,
        int $number,
        string $name,
        string $base,
        bool $dryRun,
    ): array
    {
        $previousVersion = GameVersion::where('is_current', true)->first();

        $stats = [
            'definition created' => 1,

            'vehicles new' => 0,
            'vehicles existing' => 0,

            'blueprints created (new vehicle)' => 0,
            'blueprints created (changed)' => 0,
            'blueprints unchanged' => 0,

            'presets upserted' => 0,

            'setups checked for compatibility' => 0,
            'setups automatically updated' => 0,
            'setups flagged needs_revision' => 0,
            'setups already requiring revision' => 0,
        ];

        // 1. Immutable definition snapshot for this version
        $definition = SetupDefinition::create($data['definition']);

        // 2. Mutable catalog data: upsert by slug id, never delete
        foreach ([
            [Manufacturer::class, 'manufacturers'],
            [Category::class, 'categories'],
            [Tire::class, 'tires'],
            [Location::class, 'locations'],
        ] as [$model, $key]) {
            $new = 0;
            foreach ($data[$key] as $row) {
                $new += (int) $this->upsertBySlug(
                    $model,
                    $row['_id'],
                    $this->withImages($model, $row['_id'], Arr::except($row, ['_id']), $base, $dryRun)
                );
            }
            $stats["{$key} new"] = $new;
            $stats["{$key} total in file"] = count($data[$key]);
        }

        // 3. Vehicles + versioned blueprints
        $changedBlueprints = [];
        foreach ($data['vehicles'] as $row) {
            $id      = $row['_id'];
            $bp      = $data['blueprints'][$id];
            $hash    = $this->blueprintHash($bp['settings']);
            $vehicle = Vehicle::find($id);
            $current = $vehicle?->setup_blueprint_id ? SetupBlueprint::find($vehicle->setup_blueprint_id) : null;

            // Blueprints created by the old seeders have no hash / valid_from: derive them.
            $currentHash = $current
                ? ($current->hash ?? $this->blueprintHash($this->plain($current->settings)))
                : null;

            if ($current && $currentHash === $hash) {
                $blueprintId = $current->id;
                if ($current->hash === null || $current->valid_from === null) {
                    $current->update([
                        'hash'        => $currentHash,
                        'valid_from'  => $current->valid_from ?? 1,
                        'valid_until' => null,
                    ]);
                }
                $stats['blueprints unchanged']++;
            } else {
                if ($current) {
                    $current->update([
                        'valid_until' => $number - 1,
                        'valid_from'  => $current->valid_from ?? 1,
                        'hash'        => $currentHash,
                    ]);
                    $stats['blueprints created (changed)']++;
                } else {
                    $stats['blueprints created (new vehicle)']++;
                }

                $newBlueprint = SetupBlueprint::create([
                    'vehicle_id'  => $id,
                    'valid_from'  => $number,
                    'valid_until' => null,
                    'hash'        => $hash,
                    'settings'    => $bp['settings'],
                    'warnings'    => $bp['warnings'] ?? [],
                ]);

                $blueprintId = $newBlueprint->id;

                // An existing blueprint was replaced.
                if ($current) {
                    $changedBlueprints[$id] = [
                        'old_blueprint_id' => $current->id,
                        'new_blueprint' => $newBlueprint,
                    ];
                }
            }

            // Presets: one document per vehicle, updated in place on every release
            $preset = SetupPreset::where('vehicle_id', $id)->first() ?? new SetupPreset();
            $preset->forceFill([
                'vehicle_id'         => $id,
                'setup_blueprint_id' => $blueprintId,
                'presets'            => $data['presets'][$id]['presets'],
            ])->save();
            $stats['presets upserted']++;

            $attributes = Arr::except($row, ['_id', 'setup_blueprint_path', 'setup_presets_path'])
                + ['setup_blueprint_id' => $blueprintId, 'setup_presets_id' => $preset->id];

            $this->upsertBySlug(Vehicle::class, $id, $this->withImages(Vehicle::class, $id, $attributes, $base, $dryRun));
            $stats[$vehicle ? 'vehicles existing' : 'vehicles new']++;
        }

        // 4. Report vehicles that exist in the DB but not in this drop (kept, never deleted)
        $missing = Vehicle::whereNotIn('_id', array_column($data['vehicles'], '_id'))->pluck('_id')->all();
        $stats['vehicles not in this drop (kept)'] = count($missing);

        // 5. Create the new version, but don't publish it yet.
        $newVersion = GameVersion::create(
            array_merge(
                Arr::except($data['version'], ['setup_definition_path']),
                [
                    'number' => $number,
                    'name' => $name,
                    'released_at' => now(),
                    'setup_definition_id' => $definition->id,
                    'is_current' => false,
                ]
            )
        );

        // 6. Assess and migrate setups.
        $this->migrateSetups(
            $changedBlueprints,
            $previousVersion,
            $newVersion,
            $stats,
        );

        // 7. Publish the new version last.
        GameVersion::where('is_current', true)->update(['is_current' => false]);

        $newVersion->update(['is_current' => true]);

        return $stats;
    }

    private function migrateSetups(
        array $changedBlueprints,
        ?GameVersion $previousVersion,
        GameVersion $newVersion,
        array &$stats,
    ): void {
        // Nothing to migrate during the first import.
        if (! $previousVersion || $changedBlueprints === []) {
            return;
        }

        // Only setups from the previous current game version are eligible.
        $setups = Setup::with(['location', 'configuration'])
            ->where('game_version_id', $previousVersion->id)
            ->whereIn('vehicle_id', array_keys($changedBlueprints))
            ->get();

        foreach ($setups as $setup) {
            $change = $changedBlueprints[(string) $setup->vehicle_id];

            // Never automatically migrate a setup already requiring revision.
            if ($setup->needs_revision) {
                $stats['setups already requiring revision']++;
                continue;
            }

            // Defensive check: the setup should reference the blueprint
            // that was current for its vehicle before this import.
            if ((string) $setup->blueprint_id !== (string) $change['old_blueprint_id']) {
                $setup->update(['needs_revision' => true]);

                $stats['setups flagged needs_revision']++;

                continue;
            }

            $stats['setups checked for compatibility']++;

            $result = $this->compatibilityService->assess(
                $setup,
                $change['new_blueprint'],
            );

            if ($result->isCompatible()) {
                // The configuration remains unchanged. Only its references move.
                $setup->update([
                    'blueprint_id' => $change['new_blueprint']->id,
                    'game_version_id' => $newVersion->id,
                ]);

                $stats['setups automatically updated']++;
            } else {
                // Keep the old references and configuration.
                $setup->update(['needs_revision' => true]);

                $stats['setups flagged needs_revision']++;
            }
        }
    }

    /**
     * Create or update a document whose _id is the in-game slug. _id is assigned directly
     * and the rest is force-filled, so neither depends on $fillable / $guarded.
     * Returns true when the document was created.
     */
    private function upsertBySlug(string $model, string $id, array $attributes): bool
    {
        $m = $model::find($id);
        $created = $m === null;
        $m ??= new $model();
        $m->_id = $id;
        $m->forceFill($attributes);
        $m->save();

        return $created;
    }

    /**
     * Store the images of one entity like the seeders do ({dir}/{id}.{ext} on the public
     * disk) and return $attrs with the storage paths filled in. A missing source image keeps
     * the entity's existing image, or null for a brand-new entity. Nothing is written on --dry-run.
     */
    private function withImages(
        string $model,
        string $id,
        array $attributes,
        string $base,
        bool $dryRun,
    ): array
    {
        $disk = Storage::disk('public');

        foreach (self::IMAGE_FIELDS[$model] ?? [] as $field => $dirConstant) {
            $relative = $attributes[$field] ?? null;
            $source   = $relative ? "{$base}/{$relative}" : null;

            if (! $source || ! is_file($source)) {
                unset($attributes[$field]);
                if ($model::find($id) === null) {
                    $attributes[$field] = null;
                }
                continue;
            }

            $path = constant("{$model}::{$dirConstant}") . '/' . $id . '.' . pathinfo($source, PATHINFO_EXTENSION);
            if (! $dryRun) {
                $disk->put($path, file_get_contents($source));
            }
            $attributes[$field] = $path;
        }

        return $attributes;
    }

    /** BSON documents/arrays -> plain PHP arrays. */
    private function plain(mixed $value): array
    {
        return json_decode(json_encode($value), true);
    }

    // ------------------------------------------------------------------ hash

    /**
     * Stable hash of a blueprint's settings. Key order is ignored, and so is the order of
     * "options" lists (treated as sets), so a reshuffled export doesn't count as a change.
     */
    private function blueprintHash(array $settings): string
    {
        foreach ($settings as &$setting) {
            if (isset($setting['options']) && is_array($setting['options'])) {
                usort($setting['options'], fn ($a, $b) => strcmp(json_encode($a), json_encode($b)));
            }
        }
        unset($setting);

        return hash('sha256', json_encode($this->canonical($settings)));
    }

    private function canonical(mixed $value): mixed
    {
        if (! is_array($value)) {
            return $value;
        }
        if (! array_is_list($value)) {
            ksort($value);
        }
        return array_map(fn ($v) => $this->canonical($v), $value);
    }
}
