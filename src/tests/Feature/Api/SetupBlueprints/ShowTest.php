<?php

use App\Models\SetupBlueprint;
use Tests\Support\VehicleTestData;

it('returns a setup blueprint with all its data', function () {
    $vehicle = VehicleTestData::create();

    $blueprint = $vehicle->setupBlueprint()->firstOrFail();

    $blueprint->update([
        'valid_from' => 3,
        'valid_until' => null,
        'settings' => [
            'Differentials.Rear.LSDPreload' => [
                'type' => 'float',
                'min_value' => 0,
                'max_value' => 200,
                'step' => 1,
            ],
            'Brakes.FrontLeft.Disc' => [
                'type' => 'db_set',
                'options' => [
                    '250/140x22 P Type1',
                    '267/175x11 P Type1',
                ],
            ],
        ],
    ]);

    $blueprint->refresh();

    $response = $this->getJson(
        route('api.setup-blueprints.show', $blueprint)
    );

    $response
        ->assertOk()
        ->assertExactJson([
            'id' => $blueprint->id,
            'vehicleId' => $vehicle->id,
            'validFrom' => 3,
            'validUntil' => null,
            'settings' => $blueprint->settings,
        ]);
});

it('returns 404 when the setup blueprint does not exist', function () {
    $this->getJson(route('api.setup-blueprints.show', 'non-existent'))
        ->assertNotFound();
});
