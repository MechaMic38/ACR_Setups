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

        $d->version = ['name' => $versionName, 'setup_definition_path' => 'setup_definition.json'];

        $d->definition = [
            'settings' => [
                'Gearbox.GearsSet'        => ['type' => 'database_reference_set', 'label' => 'Gear set'],
                'Suspension.Front.Camber' => ['type' => 'float', 'label' => 'Front camber'],
            ],
            'groups' => [
                ['kind' => 'group', 'name' => 'Gearbox', 'children' => [
                    ['kind' => 'setting', 'path' => 'Gearbox.GearsSet'],
                ]],
                ['kind' => 'group', 'name' => 'Suspension', 'children' => [
                    ['kind' => 'setting', 'path' => 'Suspension.Front.Camber'],
                ]],
            ],
            'symmetrical_settings' => [],
        ];

        $d->manufacturers = [['_id' => 'MakerX', 'name' => 'Maker X', 'img_path' => 'images/manufacturers/MakerX.png']];
        $d->categories    = [['_id' => 'CatY', 'name' => 'Category Y']];
        $d->tires         = [['_id' => 'TarmacSoft', 'name' => 'Soft', 'description' => '', 'type' => 'Tarmac', 'surface_conditions' => ['Dry']]];
        $d->locations     = [[
            '_id' => 'Alsace', 'name' => 'Alsace', 'description' => '', 'country' => 'France',
            'surface_type' => 'Tarmac', 'tire_compound_ids' => ['TarmacSoft'],
            'img_banner_path' => 'images/locations/Alsace_banner.png',
            'img_bg_path' => 'images/locations/Alsace_bg.png',
        ]];

        foreach (['VehicleA', 'VehicleB'] as $id) {
            $d->vehicles[] = [
                '_id' => $id, 'name' => $id,
                'manufacturer_id' => 'MakerX', 'category_id' => 'CatY',
                'setup_blueprint_path' => "vehicle_blueprints/{$id}.json",
                'setup_presets_path'   => "vehicle_presets/{$id}.json",
                'img_path' => "images/vehicles/{$id}.png",
            ];
            $d->blueprints[$id] = [
                'vehicle_id' => $id,
                'settings' => [
                    'Gearbox.GearsSet'        => ['type' => 'database_reference_set', 'options' => ['1', '2', '3']],
                    'Suspension.Front.Camber' => ['type' => 'float', 'range' => ['min' => -3.0, 'max' => 0.0, 'step' => 0.1]],
                ],
                'warnings' => [],
            ];
            $d->presets[$id] = [
                'vehicle_id' => $id,
                'presets' => ['Tarmac' => ['Gearbox.GearsSet' => '1', 'Suspension.Front.Camber' => -1.5]],
            ];
        }

        return $d;
    }

    /** Also write the (fake) image files referenced by the JSON. */
    public function withImages(): static
    {
        $this->withImages = true;
        return $this;
    }

    /** A real change: narrows the camber range of one vehicle. */
    public function changeBlueprint(string $vehicleId): static
    {
        $this->blueprints[$vehicleId]['settings']['Suspension.Front.Camber']['range']['max'] = -0.5;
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

        $put = fn (string $rel, array $data) => file_put_contents(
            "{$dir}/json/{$rel}",
            json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
        );

        $put('game_version.json', $this->version);
        $put('setup_definition.json', $this->definition);
        $put('manufacturers.json', $this->manufacturers);
        $put('categories.json', $this->categories);
        $put('tires.json', $this->tires);
        $put('locations.json', $this->locations);
        $put('vehicles.json', $this->vehicles);

        foreach ($this->blueprints as $id => $blueprint) {
            $put("vehicle_blueprints/{$id}.json", $blueprint);
        }
        foreach ($this->presets as $id => $preset) {
            $put("vehicle_presets/{$id}.json", $preset);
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
