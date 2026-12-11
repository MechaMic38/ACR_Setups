<?php

use App\Enums\SurfaceConditionEnum;
use App\Models\Location;
use App\Models\SetupBlueprint;
use App\Models\User;
use App\Models\Vehicle;
use Tests\Support\SetupTestData;

/*
|--------------------------------------------------------------------------
| Normal operations
|--------------------------------------------------------------------------
*/

it('allows the owner to update a setup and its configuration', function () {
    $context = SetupTestData::createStoreContext();

    $setup = SetupTestData::createSetup(
        user: $context['user'],
        location: $context['location'],
        vehicle: $context['vehicle'],
    );

    $configuration = SetupTestData::validConfiguration();

    // Change a few valid values.
    $configuration['settings']['Differentials.Rear.LSDPreload'] = 120;
    $configuration['settings']['Other.Lights.AdditionalLights'] = true;

    // Select a different valid surface condition.
    $currentSurface = $setup->getRawOriginal('surface_condition');

    $newSurface = collect(SurfaceConditionEnum::cases())
        ->map(fn ($case) => $case->value)
        ->first(fn ($value) => $value !== $currentSurface);

    expect($newSurface)->not->toBeNull();

    $response = $this
        ->actingAs($context['user'], 'sanctum')
        ->patchJson(route('api.setups.update', $setup), [
            'surface_condition' => $newSurface,
            'configuration' => $configuration,
        ]);

    $response
        ->assertOk()
        ->assertJsonPath('id', $setup->id)
        ->assertJsonPath('surfaceCondition', $newSurface)
        ->assertJsonPath('permissions.update', true)
        ->assertJsonPath('permissions.delete', true);

    // Reload everything from MongoDB.
    $setup->refresh()->load('configuration');

    expect($setup->getRawOriginal('surface_condition'))
        ->toBe($newSurface);

    expect($setup->configuration->tires)
        ->toEqual($configuration['tires']);

    expect($setup->configuration->settings)
        ->toEqual($configuration['settings']);
});

it('does not modify a setup when its updated configuration is invalid', function () {
    $context = SetupTestData::createStoreContext();

    $setup = SetupTestData::createSetup(
        user: $context['user'],
        location: $context['location'],
        vehicle: $context['vehicle'],
    );

    $setup->load('configuration');

    $originalSurface = $setup->getRawOriginal('surface_condition');
    $originalTires = $setup->configuration->tires;
    $originalSettings = $setup->configuration->settings;

    $configuration = SetupTestData::validConfiguration();

    // This disc requires "2x48 Type1", but the existing
    // configuration still specifies "2x48 Type2".
    $configuration['settings']['Brakes.FrontLeft.Disc'] =
        '267/175x11 P Type1';

    $this->actingAs($context['user'], 'sanctum')
        ->patchJson(route('api.setups.update', $setup), [
            'surface_condition' => SurfaceConditionEnum::cases()[0]->value,
            'configuration' => $configuration,
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(
            'Brakes.FrontLeft.Caliper'
        );

    $setup->refresh()->load('configuration');

    expect($setup->getRawOriginal('surface_condition'))
        ->toBe($originalSurface);

    expect($setup->configuration->tires)
        ->toEqual($originalTires);

    expect($setup->configuration->settings)
        ->toEqual($originalSettings);
});

/*
|--------------------------------------------------------------------------
| Permissions
|--------------------------------------------------------------------------
*/

it('does not allow guests to update setups', function () {
    $setup = SetupTestData::createSetup();

    $this->patchJson(route('api.setups.update', $setup))
        ->assertUnauthorized();
});

it('does not allow users to update setups they do not own', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();

    $setup = SetupTestData::createSetup(user: $owner);

    $this->actingAs($otherUser, 'sanctum')
        ->patchJson(route('api.setups.update', $setup))
        ->assertForbidden();
});

it('does not allow changing setup relationship references', function () {
    $context = SetupTestData::createStoreContext();

    $setup = SetupTestData::createSetup(
        user: $context['user'],
        location: $context['location'],
        vehicle: $context['vehicle'],
    );

    $otherUser = User::factory()->create();
    $otherLocation = Location::factory()->create();

    $otherVehicle = Vehicle::factory()->create();

    $otherBlueprint = SetupBlueprint::factory()
        ->for($otherVehicle)
        ->create();

    $configuration = SetupTestData::validConfiguration();

    $this->actingAs($context['user'], 'sanctum')
        ->patchJson(route('api.setups.update', $setup), [
            'surface_condition' => SurfaceConditionEnum::cases()[0]->value,
            'configuration' => $configuration,

            // Attempts to replace existing references.
            'user_id' => $otherUser->id,
            'location_id' => $otherLocation->id,
            'vehicle_id' => $otherVehicle->id,
            'blueprint_id' => $otherBlueprint->id,
        ])
        ->assertOk();

    $setup->refresh();

    expect($setup->user_id)->toBe($context['user']->id);
    expect($setup->location_id)->toBe($context['location']->id);
    expect($setup->vehicle_id)->toBe($context['vehicle']->id);
    expect($setup->blueprint_id)->toBe($context['blueprint']->id);
});
