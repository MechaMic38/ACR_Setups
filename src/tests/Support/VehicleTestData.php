<?php

namespace Tests\Support;

use App\Models\SetupBlueprint;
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

        // Attach the blueprint to the vehicle.
        $vehicle->update([
            'setup_blueprint_id' => $blueprint->id,
        ]);

        return $vehicle->refresh();
    }
}
