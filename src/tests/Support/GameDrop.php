<?php

namespace Tests\Support;

use Illuminate\Support\Facades\File;

/**
 * Builds a tiny fake "game version" folder (json/ + images/) for the importer tests.
 * Tweak the public arrays or use the helpers, then call write() to get the folder path.
 */
class GameDrop
{
    private static array $dirs = [];

    private const FIXTURE_PATH = 'tests/Fixtures/GameVersion/valid/json';

    public array $version = [];
    public array $definition = [];
    public array $manufacturers = [];
    public array $categories = [];
    public array $tires = [];
    public array $locations = [];
    public array $vehicles = [];
    public array $blueprints = [];
    public array $presets = [];

    private bool $withImages = false;

    public static function make(string $versionName = '1.0'): static
    {
        $d = new static();

        $d->version = self::readJson('game_version.json');
        $d->version['name'] = $versionName;

        $d->definition = self::readJson('setup_definition.json');
        $d->manufacturers = self::readJson('manufacturers.json');
        $d->categories = self::readJson('categories.json');
        $d->tires = self::readJson('tires.json');
        $d->locations = self::readJson('locations.json');
        $d->vehicles = self::readJson('vehicles.json');

        foreach ($d->vehicles as $vehicle) {
            $id = $vehicle['_id'];

            $d->blueprints[$id] = self::readJson(
                $vehicle['setup_blueprint_path']
            );

            $d->presets[$id] = self::readJson(
                $vehicle['setup_presets_path']
            );
        }

        return $d;
    }

    private static function readJson(string $path): array
    {
        $file = base_path(self::FIXTURE_PATH . '/' . $path);

        return json_decode(
            File::get($file),
            associative: true,
            flags: JSON_THROW_ON_ERROR,
        );
    }

    /** Also write the (fake) image files referenced by the JSON. */
    public function withImages(): static
    {
        $this->withImages = true;
        return $this;
    }

    public function setBlueprintRange(
        string $vehicleId,
        string $setting,
        string $bound,
        int|float $value,
    ): static {
        if (! in_array($bound, ['min', 'max'], true)) {
            throw new \InvalidArgumentException(
                "Invalid range bound: {$bound}."
            );
        }

        if (
            ! isset($this->blueprints[$vehicleId])
            || ! isset($this->blueprints[$vehicleId]['settings'][$setting]['range'])
        ) {
            throw new \InvalidArgumentException(
                "Setting '{$setting}' does not have a range in blueprint '{$vehicleId}'."
            );
        }

        $this->blueprints[$vehicleId]['settings'][$setting]['range'][$bound] = $value;

        return $this;
    }

    /** A cosmetic change: same blueprint, different key and option order. */
    public function reorderBlueprint(string $vehicleId): static
    {
        $settings = array_reverse($this->blueprints[$vehicleId]['settings'], true);
        foreach ($settings as &$rule) {
            if (isset($rule['options'])) {
                $rule['options'] = array_reverse($rule['options']);
            }
        }
        unset($rule);
        $this->blueprints[$vehicleId]['settings'] = $settings;

        return $this;
    }

    public function write(): string
    {
        $dir = sys_get_temp_dir() . '/acr-drop-' . uniqid('', true);
        self::$dirs[] = $dir;

        foreach (['json/vehicle_blueprints', 'json/vehicle_presets', 'images/vehicles', 'images/manufacturers', 'images/locations'] as $sub) {
            mkdir("{$dir}/{$sub}", 0777, true);
        }

        $put = function (string $rel, array $data) use ($dir) {
            $file = "{$dir}/json/{$rel}";

            File::ensureDirectoryExists(dirname($file));

            file_put_contents(
                $file,
                json_encode(
                    $data,
                    JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES,
                ),
            );
        };

        $put('game_version.json', $this->version);
        $put('setup_definition.json', $this->definition);
        $put('manufacturers.json', $this->manufacturers);
        $put('categories.json', $this->categories);
        $put('tires.json', $this->tires);
        $put('locations.json', $this->locations);
        $put('vehicles.json', $this->vehicles);

        foreach ($this->vehicles as $vehicle) {
            $id = $vehicle['_id'];

            $put(
                $vehicle['setup_blueprint_path'],
                $this->blueprints[$id],
            );

            $put(
                $vehicle['setup_presets_path'],
                $this->presets[$id],
            );
        }

        if ($this->withImages) {
            foreach ($this->imagePaths() as $rel) {
                file_put_contents("{$dir}/{$rel}", 'fake-image');
            }
        }

        return $dir;
    }

    public static function cleanUp(): void
    {
        foreach (self::$dirs as $dir) {
            File::deleteDirectory($dir);
        }
        self::$dirs = [];
    }

    private function imagePaths(): array
    {
        $paths = [];
        foreach ([$this->manufacturers, $this->vehicles, $this->locations] as $rows) {
            foreach ($rows as $row) {
                foreach (['img_path', 'img_banner_path', 'img_bg_path'] as $field) {
                    if (! empty($row[$field])) {
                        $paths[] = $row[$field];
                    }
                }
            }
        }
        return $paths;
    }
}
