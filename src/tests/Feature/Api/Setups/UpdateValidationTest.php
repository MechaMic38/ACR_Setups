<?php

use App\Models\Location;
use Tests\Support\SetupTestData;

it('requires a complete payload when updating a setup', function () {
    $context = SetupTestData::createStoreContext();

    $setup = SetupTestData::createSetup(
        user: $context['user'],
        location: $context['location'],
        vehicle: $context['vehicle'],
    );

    $this->actingAs($context['user'], 'sanctum')
        ->patchJson(route('api.setups.update', $setup), [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'surface_condition',
            'configuration',
        ]);
});

it('rejects invalid surface conditions when updating a setup', function () {
    $context = SetupTestData::createStoreContext();

    $setup = SetupTestData::createSetup(
        user: $context['user'],
        location: $context['location'],
        vehicle: $context['vehicle'],
    );

    $payload = SetupTestData::validStorePayload($context);
    $payload['surface_condition'] = 'InvalidSurface';

    $this->actingAs($context['user'], 'sanctum')
        ->patchJson(route('api.setups.update', $setup), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('surface_condition');
});

it('validates tires against the setup existing location', function () {
    $context = SetupTestData::createStoreContext();

    $setup = SetupTestData::createSetup(
        user: $context['user'],
        location: $context['location'],
        vehicle: $context['vehicle'],
    );

    $otherLocation = Location::factory()->create([
        'tire_compound_ids' => ['UnsupportedCompound'],
    ]);

    $payload = SetupTestData::validStorePayload($context);

    // Attempt to change the location and use a compound
    // supported only by that other location.
    $payload['location_id'] = $otherLocation->id;

    $payload['configuration']['tires']['FrontLeft'] =
        'UnsupportedCompound';

    $this->actingAs($context['user'], 'sanctum')
        ->patchJson(route('api.setups.update', $setup), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('configuration.tires');
});
