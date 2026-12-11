<?php

use App\Models\Vehicle;
use Tests\Support\VehicleTestData;

it('returns the setup preset associated with a vehicle', function () {
    $vehicle = VehicleTestData::create();

    $preset = $vehicle->setupPreset()->firstOrFail();

    $response = $this->getJson(
        route('api.vehicles.presets.show', $vehicle)
    );

    $response
        ->assertOk()
        ->assertExactJson([
            'id' => $preset->id,
            'setupBlueprintId' => $preset->setup_blueprint_id,
            'presets' => $preset->presets,
        ]);
});

it('returns 404 when the vehicle has no associated setup preset', function () {
    // Deliberately create a vehicle that violates the domain invariant.
    // This exercises the controller's defensive missing-preset branch.
    $vehicle = Vehicle::factory()->create([
        'setup_presets_id' => null,
    ]);

    $this->getJson(
        route('api.vehicles.presets.show', $vehicle)
    )
        ->assertNotFound()
        ->assertExactJson([
            'error' => 'Setup presets not found.',
        ]);
});

it('returns 404 when the vehicle does not exist', function () {
    $this->getJson(
        route('api.vehicles.presets.show', 'non-existent')
    )->assertNotFound();
});
