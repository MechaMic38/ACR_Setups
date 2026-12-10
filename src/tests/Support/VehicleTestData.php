<?php

namespace Tests\Support;

use App\Models\SetupBlueprint;
use App\Models\SetupPreset;
use App\Models\Vehicle;

final class VehicleTestData
{
    public static function create(array $attributes = []): Vehicle
    {
        // Create the vehicle first.
        $vehicle = Vehicle::factory()->create([
            ...$attributes,
            'setup_blueprint_id' => null,
        ]);

        // Create its blueprint, referencing the vehicle.
        $blueprint = SetupBlueprint::factory()->create([
            'vehicle_id' => $vehicle->id,
        ]);

        // Create its preset, referencing the vehicle.
        $preset = SetupPreset::factory()->create([
            'setup_blueprint_id' => $blueprint->id,
        ]);

        // Attach both blueprint and preset
        $vehicle->update([
            'setup_blueprint_id' => $blueprint->id,
            'setup_presets_id' => $preset->id,
        ]);

        return $vehicle->refresh();
    }
}
