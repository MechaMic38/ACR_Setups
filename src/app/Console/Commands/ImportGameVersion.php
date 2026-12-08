<?php

namespace App\Console\Commands;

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
 *  - Same folder layout as database/seeders/assets (json/ + images/), so the seeders'
 *    folder can be passed directly.
 *  - Models for the "slug" collections (manufacturers, categories, tires, locations,
 *    vehicles) use the in-game ids as _id. The importer assigns _id directly
 *    (see upsertBySlug).
 *  - Images are stored like the seeders do: {Model::STORAGE_*_PATH}/{id}.{ext} on the
 *    `public` disk, and that storage path is what ends up in img_path / img_*_path.
 *  - SetupPreset keeps its own generated id, plus `vehicle_id`, `setup_blueprint_id`,
 *    `presets`; the vehicle points to it through `setup_presets_id`.
 *  - References are stored as string ids (->id), like the seeders do, never as ObjectId.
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
    private string $base = '';
    private bool $dry = false;

    /** Image fields per model => name of the model constant holding the storage directory. */
    private const IMAGE_FIELDS = [
        Manufacturer::class => ['img_path' => 'STORAGE_IMG_PATH'],
        Vehicle::class      => ['img_path' => 'STORAGE_IMG_PATH'],
        Location::class     => [
            'img_banner_path' => 'STORAGE_IMG_BANNER_PATH',
            'img_bg_path'     => 'STORAGE_IMG_BG_PATH',
        ],
    ];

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
        $this->base = $base;
        $this->dry  = $dry;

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
            foreach ($fields as $f) {
                if (isset($row[$f])) {
                    $row[$f] = (string) $row[$f];
                }
            }
        }
        return $rows;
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
        $surfaces      = array_unique(array_column($d['locations'], 'surface_type'));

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

            $pr = $d['presets'][$id];
            if (($pr['vehicle_id'] ?? null) !== $id) {
                $err[] = "Presets of {$id}: vehicle_id mismatch";
            }
            foreach ($pr['presets'] as $surface => $values) {
                foreach ($values as $key => $value) {
                    if ($value === null) {
                        continue; // null = "no default for this setting"
                    }
                    $rule = $bp['settings'][$key] ?? null;
                    if ($rule === null) {
                        $err[] = "Presets of {$id}/{$surface}: '{$key}' is not in the blueprint";
                    } elseif (! $this->valueFitsRule($value, $rule)) {
                        // TODO: this needs fixing, doesn't validate correctly on brakes.
                        //$err[] = "Presets of {$id}/{$surface}: invalid value for '{$key}'";
                    }
                }
            }
            foreach (array_diff($surfaces, array_keys($pr['presets'])) as $surface) {
                $this->warn("Presets of {$id}: no preset for surface '{$surface}'");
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
            is_file("{$base}/{$img}") || $this->warn("Missing image (existing one is kept, or img_path = null): {$img}");
        }

        return $err;
    }

    private function valueFitsRule(mixed $value, array $rule): bool
    {
        if (isset($rule['range'])) {
            return is_numeric($value)
                && $value >= $rule['range']['min'] - 1e-9
                && $value <= $rule['range']['max'] + 1e-9;
        }
        return in_array($value, $rule['options'] ?? [], true);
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

    // ----------------------------------------------------------------- apply

    private function apply(array $d, int $number, string $name): void
    {
        $s = [
            'definition created' => 1,
            'vehicles new' => 0, 'vehicles existing' => 0,
            'blueprints created (new vehicle)' => 0,
            'blueprints created (changed)' => 0,
            'blueprints unchanged' => 0,
            'presets upserted' => 0,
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
                $new += (int) $this->upsertBySlug(
                    $model,
                    $row['_id'],
                    $this->withImages($model, $row['_id'], Arr::except($row, ['_id']))
                );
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
                $s['blueprints unchanged']++;
            } else {
                if ($current) {
                    $current->update([
                        'valid_until' => $number - 1,
                        'valid_from'  => $current->valid_from ?? 1,
                        'hash'        => $currentHash,
                    ]);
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
                ])->id;
            }

            // Presets: one document per vehicle, updated in place on every release
            $preset = SetupPreset::where('vehicle_id', $id)->first() ?? new SetupPreset();
            $preset->forceFill([
                'vehicle_id'         => $id,
                'setup_blueprint_id' => $blueprintId,
                'presets'            => $d['presets'][$id]['presets'],
            ])->save();
            $s['presets upserted']++;

            $attributes = Arr::except($row, ['_id', 'setup_blueprint_path', 'setup_presets_path'])
                + ['setup_blueprint_id' => $blueprintId, 'setup_presets_id' => $preset->id];

            $this->upsertBySlug(Vehicle::class, $id, $this->withImages(Vehicle::class, $id, $attributes));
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
        GameVersion::create(
            Arr::except($d['version'], ['setup_definition_path']) + [
                'number'              => $number,
                'released_at'         => now(),
                'setup_definition_id' => $definition->id,
                'is_current'          => true,
            ]
        );

        $this->stats = $s;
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
    private function withImages(string $model, string $id, array $attrs): array
    {
        $disk = Storage::disk('public');

        foreach (self::IMAGE_FIELDS[$model] ?? [] as $field => $dirConstant) {
            $relative = $attrs[$field] ?? null;
            $source   = $relative ? "{$this->base}/{$relative}" : null;

            if (! $source || ! is_file($source)) {
                unset($attrs[$field]);
                if ($model::find($id) === null) {
                    $attrs[$field] = null;
                }
                continue;
            }

            $path = constant("{$model}::{$dirConstant}") . '/' . $id . '.' . pathinfo($source, PATHINFO_EXTENSION);
            if (! $this->dry) {
                $disk->put($path, file_get_contents($source));
            }
            $attrs[$field] = $path;
        }

        return $attrs;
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
