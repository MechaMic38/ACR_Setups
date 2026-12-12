<?php

namespace App\Services;

use App\Data\GameVersionImportValidationResult;

class GameVersionImportValidator extends Service
{
    public function validate(
        array $data,
        string $base,
    ): GameVersionImportValidationResult {
        $errors = [];
        $warnings = [];

        $defKeys = array_keys($data['definition']['settings']);

        $ids = fn (string $key) => array_column($data[$key], '_id');

        $manufacturers = $ids('manufacturers');
        $categories = $ids('categories');
        $tires = $ids('tires');

        $surfaces = array_unique(
            array_column($data['locations'], 'surface_type')
        );

        foreach ($data['vehicles'] as $vehicle) {
            $id = $vehicle['_id'];

            if (! in_array($vehicle['manufacturer_id'], $manufacturers, true)) {
                $errors[] = "Vehicle {$id}: unknown manufacturer {$vehicle['manufacturer_id']}";
            }

            if (! in_array($vehicle['category_id'], $categories, true)) {
                $errors[] = "Vehicle {$id}: unknown category {$vehicle['category_id']}";
            }

            // Blueprint consistency.
            $blueprint = $data['blueprints'][$id];

            if (($blueprint['vehicle_id'] ?? null) !== $id) {
                $errors[] = "Blueprint of {$id}: vehicle_id mismatch";
            }

            foreach (array_diff(array_keys($blueprint['settings']), $defKeys) as $key) {
                $errors[] = "Blueprint of {$id}: setting '{$key}' missing from the setup definition";
            }

            // Preset consistency.
            $presets = $data['presets'][$id];

            if (($presets['vehicle_id'] ?? null) !== $id) {
                $errors[] = "Presets of {$id}: vehicle_id mismatch";
            }

            foreach ($presets['presets'] as $surface => $values) {
                foreach ($values as $key => $value) {
                    if ($value === null) {
                        continue;
                    }

                    $rule = $blueprint['settings'][$key] ?? null;

                    if ($rule === null) {
                        $errors[] = "Presets of {$id}/{$surface}: '{$key}' is not in the blueprint";
                    } elseif (! $this->valueFitsRule($value, $rule)) {
                        // TODO: improve validation for database reference sets and settings with dependencies, particularly brakes.
                    }
                }
            }

            foreach (array_diff($surfaces, array_keys($presets['presets'])) as $surface) {
                $warnings[] = "Presets of {$id}: no preset for surface '{$surface}'";
            }
        }

        // Location tire references.
        foreach ($data['locations'] as $location) {
            foreach (array_diff($location['tire_compound_ids'], $tires) as $tire) {
                $errors[] = "Location {$location['_id']}: unknown tire {$tire}";
            }
        }

        // Setup definition group tree.
        foreach (array_diff(
            $this->groupPaths($data['definition']['groups']),
            $defKeys,
        ) as $path) {
            $errors[] = "Group tree references unknown setting '{$path}'";
        }

        // Symmetrical settings.
        foreach ($data['definition']['symmetrical_settings'] as $pair) {
            foreach (['a', 'b'] as $side) {
                if (! in_array($pair[$side], $defKeys, true)) {
                    $errors[] = "Symmetrical setting '{$pair[$side]}' missing from definition";
                }
            }
        }

        // Image references.
        foreach ($this->imagePaths($data) as $image) {
            if (! is_file("{$base}/{$image}")) {
                $warnings[] = "Missing image (existing one is kept, or img_path = null): {$image}";
            }
        }

        return new GameVersionImportValidationResult(
            errors: $errors,
            warnings: $warnings,
        );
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
        $paths = [];

        foreach ($nodes as $node) {
            if (($node['kind'] ?? null) === 'setting') {
                $paths[] = $node['path'];
            } else {
                $paths = array_merge(
                    $paths,
                    $this->groupPaths($node['children'] ?? []),
                );
            }
        }

        return $paths;
    }

    private function imagePaths(array $data): array
    {
        $paths = [];

        foreach (['manufacturers', 'vehicles', 'locations'] as $key) {
            foreach ($data[$key] as $row) {
                foreach (['img_path', 'img_bg_path', 'img_banner_path'] as $field) {
                    if (! empty($row[$field])) {
                        $paths[] = $row[$field];
                    }
                }
            }
        }

        return array_values(array_unique($paths));
    }
}
