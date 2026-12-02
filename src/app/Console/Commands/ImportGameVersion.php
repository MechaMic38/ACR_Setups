<?php

namespace App\Console\Commands;

use App\Models\Category;
use App\Models\GameVersion;
use App\Models\Location;
use App\Models\Manufacturer;
use App\Models\Setup;
use App\Models\SetupBlueprint;
use App\Models\SetupDefinition;
use App\Models\Tire;
use App\Models\Vehicle;
use Illuminate\Console\Command;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

/**
 * php artisan game:import /path/to/Game-Version-Data --dry-run
 * php artisan game:import /path/to/Game-Version-Data
 *
 * Assumptions:
 *  - mongodb/laravel-mongodb v4+, MongoDB running as a replica set (transactions).
 *  - Models for the "slug" collections (manufacturers, categories, tires, locations,
 *    vehicles) use string _id values: $keyType = 'string', $incrementing = false,
 *    $guarded = [].
 *  - Blueprints, definitions and game versions use auto-generated ObjectIds.
 *  - SetupBlueprint has an extra `hash` field (sha256 of its canonical settings).
 */
class ImportGameVersion extends Command
{
    protected $signature = 'game:import
        {path : Folder containing json/ and images/}
        {--number= : Version number (default: latest + 1)}
        {--dry-run : Validate and compute the diff, write nothing}';

    protected $description = 'Import a new game version (definition, blueprints, catalog data)';

    private array $stats = [];

    public function handle(): int
    {
        $base = rtrim($this->argument('path'), '/\\');

        try {
            $data = $this->load($base);
        } catch (\Throwable $e) {
            $this->error($e->getMessage());
            return self::FAILURE;
        }

        $errors = $this->validate($data, $base);
        if ($errors) {
            foreach ($errors as $e) {
                $this->error($e);
            }
            $this->error(count($errors) . ' validation error(s). Nothing was imported.');
            return self::FAILURE;
        }

        $name   = $data['version']['name'];
        $number = (int) ($this->option('number') ?: ((GameVersion::max('number') ?? 0) + 1));

        if (GameVersion::where('name', $name)->orWhere('number', $number)->exists()) {
            $this->error("Game version '{$name}' / number {$number} already exists.");
            return self::FAILURE;
        }

        $dry = (bool) $this->option('dry-run');

        // Images first: idempotent, and harmless if the DB step later fails.
        if (! $dry) {
            $this->copyImages($base, $data);
        }

        try {
            DB::connection('mongodb')->transaction(function () use ($data, $number, $name, $dry) {
                $this->apply($data, $number, $name);
                if ($dry) {
                    throw new RuntimeException('dry-run'); // forces rollback
                }
            });
        } catch (RuntimeException $e) {
            if ($e->getMessage() !== 'dry-run') {
                throw $e;
            }
        }

        if (! $dry) {
            Cache::forget('current_game_version');
            Cache::forget('current_blueprint_ids');
        }

        $this->table(['What', 'Count'], collect($this->stats)->map(fn ($v, $k) => [$k, $v])->values()->all());
        $this->info($dry ? "Dry run for '{$name}' (#{$number}): nothing written." : "Imported '{$name}' (#{$number}).");

        return self::SUCCESS;
    }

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
        $vehicles = $read('vehicles.json');

        $blueprints = [];
        foreach ($vehicles as $v) {
            $blueprints[$v['_id']] = $read($v['setup_blueprint_path']);
        }

        return [
            'version'       => $version,
            'definition'    => $read($version['setup_definition_path']),
            'manufacturers' => $read('manufacturers.json'),
            'categories'    => $read('categories.json'),
            'tires'         => $read('tires.json'),
            'locations'     => $read('locations.json'),
            'vehicles'      => $vehicles,
            'blueprints'    => $blueprints,
        ];
    }

    // -------------------------------------------------------------- validate

    private function validate(array $d, string $base): array
    {
        $err = [];
        $defKeys = array_keys($d['definition']['settings']);

        $ids = fn (string $k) => array_column($d[$k], '_id');
        $manufacturers = $ids('manufacturers');
        $categories    = $ids('categories');
        $tires         = $ids('tires');

        foreach ($d['vehicles'] as $v) {
            $id = $v['_id'];
            in_array($v['manufacturer_id'], $manufacturers, true) || $err[] = "Vehicle {$id}: unknown manufacturer {$v['manufacturer_id']}";
            in_array($v['category_id'], $categories, true)       || $err[] = "Vehicle {$id}: unknown category {$v['category_id']}";

            $bp = $d['blueprints'][$id];
            if (($bp['vehicle_id'] ?? null) !== $id) {
                $err[] = "Blueprint of {$id}: vehicle_id mismatch";
            }
            foreach (array_diff(array_keys($bp['settings']), $defKeys) as $k) {
                $err[] = "Blueprint of {$id}: setting '{$k}' missing from the setup definition";
            }
        }

        foreach ($d['locations'] as $l) {
            foreach (array_diff($l['tire_compound_ids'], $tires) as $t) {
                $err[] = "Location {$l['_id']}: unknown tire {$t}";
            }
        }

        foreach (array_diff($this->groupPaths($d['definition']['groups']), $defKeys) as $p) {
            $err[] = "Group tree references unknown setting '{$p}'";
        }

        foreach ($d['definition']['symmetrical_settings'] as $pair) {
            foreach (['a', 'b'] as $side) {
                in_array($pair[$side], $defKeys, true) || $err[] = "Symmetrical setting '{$pair[$side]}' missing from definition";
            }
        }

        foreach ($this->imagePaths($d) as $img) {
            is_file("{$base}/{$img}") || $err[] = "Missing image: {$img}";
        }

        return $err;
    }

    private function groupPaths(array $nodes): array
    {
        $out = [];
        foreach ($nodes as $n) {
            if (($n['kind'] ?? null) === 'setting') {
                $out[] = $n['path'];
            } else {
                $out = array_merge($out, $this->groupPaths($n['children'] ?? []));
            }
        }
        return $out;
    }

    private function imagePaths(array $d): array
    {
        $paths = [];
        foreach (['manufacturers', 'vehicles', 'locations'] as $k) {
            foreach ($d[$k] as $row) {
                foreach (['img_path', 'img_bg_path', 'img_banner_path'] as $f) {
                    if (! empty($row[$f])) {
                        $paths[] = $row[$f];
                    }
                }
            }
        }
        return array_values(array_unique($paths));
    }

    private function copyImages(string $base, array $data): void
    {
        $disk = Storage::disk('public');
        foreach ($this->imagePaths($data) as $img) {
            $disk->put($img, file_get_contents("{$base}/{$img}"));
        }
    }

    // ----------------------------------------------------------------- apply

    private function apply(array $d, int $number, string $name): void
    {
        $s = [
            'definition created' => 1,
            'vehicles new' => 0, 'vehicles existing' => 0,
            'blueprints created (new vehicle)' => 0,
            'blueprints created (changed)' => 0,
            'blueprints unchanged' => 0,
            'setups flagged needs_revision' => 0,
        ];

        // 1. Immutable definition snapshot for this version
        $definition = SetupDefinition::create($d['definition']);

        // 2. Mutable catalog data: upsert by slug id, never delete
        foreach ([
            [Manufacturer::class, 'manufacturers'],
            [Category::class, 'categories'],
            [Tire::class, 'tires'],
            [Location::class, 'locations'],
        ] as [$model, $key]) {
            $new = 0;
            foreach ($d[$key] as $row) {
                $m = $model::updateOrCreate(['_id' => $row['_id']], Arr::except($row, ['_id']));
                $new += (int) $m->wasRecentlyCreated;
            }
            $s["{$key} new"] = $new;
            $s["{$key} total in file"] = count($d[$key]);
        }

        // 3. Vehicles + versioned blueprints
        $changedVehicleIds = [];
        foreach ($d['vehicles'] as $row) {
            $id      = $row['_id'];
            $bp      = $d['blueprints'][$id];
            $hash    = $this->blueprintHash($bp['settings']);
            $vehicle = Vehicle::find($id);
            $current = $vehicle?->setup_blueprint_id ? SetupBlueprint::find($vehicle->setup_blueprint_id) : null;

            if ($current && $current->hash === $hash) {
                $blueprintId = $current->getKey();
                $s['blueprints unchanged']++;
            } else {
                if ($current) {
                    $current->update(['valid_until' => $number - 1]);
                    $changedVehicleIds[] = $id;
                    $s['blueprints created (changed)']++;
                } else {
                    $s['blueprints created (new vehicle)']++;
                }

                $blueprintId = SetupBlueprint::create([
                    'vehicle_id'  => $id,
                    'valid_from'  => $number,
                    'valid_until' => null,
                    'hash'        => $hash,
                    'settings'    => $bp['settings'],
                    'warnings'    => $bp['warnings'] ?? [],
                ])->getKey();
            }

            Vehicle::updateOrCreate(
                ['_id' => $id],
                Arr::except($row, ['_id', 'setup_blueprint_path']) + ['setup_blueprint_id' => $blueprintId]
            );
            $s[$vehicle ? 'vehicles existing' : 'vehicles new']++;
        }

        // 4. Existing setups of vehicles whose blueprint changed are now outdated.
        //    (All of them still point at an older blueprint by construction.)
        if ($changedVehicleIds) {
            $s['setups flagged needs_revision'] = Setup::whereIn('vehicle_id', $changedVehicleIds)
                ->update(['needs_revision' => true]);
        }

        // 5. Report vehicles that exist in the DB but not in this drop (kept, never deleted)
        $missing = Vehicle::whereNotIn('_id', array_column($d['vehicles'], '_id'))->pluck('_id')->all();
        $s['vehicles not in this drop (kept)'] = count($missing);

        // 6. Publish the version last: flip is_current
        GameVersion::where('is_current', true)->update(['is_current' => false]);
        GameVersion::create([
            'number'              => $number,
            'name'                => $name,
            'released_at'         => now(),
            'setup_definition_id' => $definition->getKey(),
            'is_current'          => true,
        ]);

        $this->stats = $s;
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
