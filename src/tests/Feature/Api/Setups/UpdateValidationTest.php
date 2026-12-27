<?php

use Tests\Support\SetupTestData;

it('requires a complete payload when updating a setup metadata', function () {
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
            'title',
        ]);
});

it('requires a complete payload when updating a setup configuration', function () {
    $context = SetupTestData::createStoreContext();

    $setup = SetupTestData::createSetup(
        user: $context['user'],
        location: $context['location'],
        vehicle: $context['vehicle'],
    );

    $this->actingAs($context['user'], 'sanctum')
        ->patchJson(route('api.setups.configuration.update', $setup), [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'configuration',
        ]);
});

it('validates tires against the setup existing location', function () {
    $context = SetupTestData::createStoreContext();

    $setup = SetupTestData::createSetup(
        user: $context['user'],
        location: $context['location'],
        vehicle: $context['vehicle'],
    );

    $payload = ['configuration' => SetupTestData::validConfiguration()];

    $payload['configuration']['tires']['FrontLeft'] =
        'UnsupportedCompound';

    $this->actingAs($context['user'], 'sanctum')
        ->patchJson(route('api.setups.configuration.update', $setup), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('tires.FrontLeft');
});
