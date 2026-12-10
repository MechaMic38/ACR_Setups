<?php

use App\Models\Vehicle;
use Tests\Support\VehicleTestData;

it('returns the setup blueprint associated with a vehicle', function () {
    $vehicle = VehicleTestData::create();

    $blueprint = $vehicle->setupBlueprint()->firstOrFail();

    $blueprint->update([
        'valid_from' => 3,
        'valid_until' => 5,
        'settings' => [
            'Differentials.Rear.LSDPreload' => [
                'type' => 'float',
                'min_value' => 0,
                'max_value' => 200,
                'step' => 1,
            ],
        ],
    ]);

    $blueprint->refresh();

    $response = $this->getJson(
        route('api.vehicles.blueprint.show', $vehicle)
    );

    $response
        ->assertOk()
        ->assertExactJson([
            'id' => $blueprint->id,
            'vehicleId' => $vehicle->id,
            'validFrom' => 3,
            'validUntil' => 5,
            'settings' => $blueprint->settings,
        ]);
});

it('returns 404 when the vehicle has no associated setup blueprint', function () {
    // Deliberately create a vehicle that violates the domain invariant.
    // This exercises the controller's defensive missing-blueprint branch.
    $vehicle = Vehicle::factory()->create([
        'setup_blueprint_id' => null,
    ]);

    $this->getJson(
        route('api.vehicles.blueprint.show', $vehicle)
    )
        ->assertNotFound()
        ->assertExactJson([
            'error' => 'Setup blueprint not found.',
        ]);
});

it('returns 404 when the vehicle does not exist', function () {
    $this->getJson(
        route('api.vehicles.blueprint.show', 'non-existent')
    )->assertNotFound();
});
