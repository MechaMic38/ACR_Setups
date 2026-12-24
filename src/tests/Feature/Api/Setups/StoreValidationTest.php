<?php

use Tests\Support\SetupTestData;

it('requires all mandatory setup fields', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    unset(
        $payload['surface_condition'],
        $payload['location_id'],
        $payload['vehicle_id'],
        $payload['configuration'],
    );

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'surface_condition',
            'location_id',
            'vehicle_id',
            'configuration',
        ]);
});

/*
|--------------------------------------------------------------------------
| Invalid references
|--------------------------------------------------------------------------
*/

it('rejects an invalid surface condition', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['surface_condition'] = 'InvalidSurface';

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('surface_condition');
});

it('rejects nonexistent locations and vehicles', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['location_id'] = 'nonexistent-location';
    $payload['vehicle_id'] = 'nonexistent-vehicle';

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'location_id',
            'vehicle_id',
        ]);
});

/*
|--------------------------------------------------------------------------
| Tires
|--------------------------------------------------------------------------
*/

it('requires the tire configuration array', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['configuration'] = [
        'settings' => $payload['configuration']['settings'],
    ];

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('configuration.tires');
});

it('requires all four tire positions', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    unset($payload['configuration']['tires']['FrontLeft']);

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'tires.FrontLeft',
        ]);
});

it('rejects tires that are unavailable at the selected location', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['configuration']['tires']['FrontLeft'] = 'UnsupportedCompound';

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'tires.FrontLeft',
        ]);
});

/*
|--------------------------------------------------------------------------
| Blueprint compliance
|--------------------------------------------------------------------------
*/

it('requires all settings defined in the vehicle blueprint', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    unset(
        $payload['configuration']['settings']['Other.Lights.AdditionalLights']
    );

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('Other.Lights.AdditionalLights');
});

it('rejects settings not defined in the vehicle blueprint', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['configuration']['settings']['Unknown.Setting'] = 123;

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('Unknown.Setting');
});

it('rejects non-boolean values for boolean settings', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['configuration']['settings']['Other.Lights.AdditionalLights'] = 'false';

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(
            'Other.Lights.AdditionalLights'
        );
});

it('rejects non-integer values for integer settings', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['configuration']['settings']['Differentials.Rear.LSDFrictionPlates'] = 2.5;

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(
            'Differentials.Rear.LSDFrictionPlates'
        );
});

it('rejects integer settings outside their allowed range', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['configuration']['settings']['Differentials.Rear.LSDFrictionPlates'] = 5;

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(
            'Differentials.Rear.LSDFrictionPlates'
        );
});

it('rejects non-numeric values for float settings', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['configuration']['settings']['Differentials.Rear.LSDPreload'] = 'eighty';

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(
            'Differentials.Rear.LSDPreload'
        );
});

it('rejects float settings outside their allowed range', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['configuration']['settings']['Differentials.Rear.LSDPreload'] = 201;

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(
            'Differentials.Rear.LSDPreload'
        );
});

it('rejects database-reference values that are not available in the blueprint', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    $payload['configuration']['settings']['Differentials.Rear.DifferentialRatio'] = '99//99';

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(
            'Differentials.Rear.DifferentialRatio'
        );
});

it('rejects incompatible dependent database-reference settings', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    // This disc requires caliper "2x48 Type1".
    $payload['configuration']['settings']['Brakes.FrontLeft.Disc'] =
        '267/175x11 P Type1';

    // The configuration still contains "2x48 Type2".
    // That combination is invalid.

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(
            'Brakes.FrontLeft.Caliper'
        );
});
