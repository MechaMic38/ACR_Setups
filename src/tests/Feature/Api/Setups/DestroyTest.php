<?php

use App\Models\Location;
use App\Models\Setup;
use App\Models\SetupConfiguration;
use App\Models\User;
use App\Models\Vehicle;
use Tests\Support\SetupTestData;

/*
|--------------------------------------------------------------------------
| Normal operations
|--------------------------------------------------------------------------
*/

it('allows the owner to delete a setup and its configuration', function () {
    $user = User::factory()->create();

    $setup = SetupTestData::createSetup(user: $user);

    $setup->load('configuration');

    $setupId = $setup->id;
    $configurationId = $setup->configuration->id;

    $locationId = $setup->location_id;
    $vehicleId = $setup->vehicle_id;

    $this->actingAs($user, 'sanctum')
        ->deleteJson(route('api.setups.destroy', $setup))
        ->assertNoContent();

    // Both documents must be deleted.
    expect(Setup::find($setupId))->toBeNull();
    expect(SetupConfiguration::find($configurationId))->toBeNull();

    // Related entities must remain untouched.
    expect(Location::find($locationId))->not->toBeNull();
    expect(Vehicle::find($vehicleId))->not->toBeNull();
});

/*
|--------------------------------------------------------------------------
| Permissions
|--------------------------------------------------------------------------
*/

it('does not allow guests to delete setups', function () {
    $setup = SetupTestData::createSetup();

    $setupId = $setup->id;

    $this->deleteJson(route('api.setups.destroy', $setup))
        ->assertUnauthorized();

    expect(Setup::find($setupId))->not->toBeNull();
});

it('does not allow users to delete setups they do not own', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();

    $setup = SetupTestData::createSetup(user: $owner);

    $setup->load('configuration');

    $setupId = $setup->id;
    $configurationId = $setup->configuration->id;

    $this->actingAs($otherUser, 'sanctum')
        ->deleteJson(route('api.setups.destroy', $setup))
        ->assertForbidden();

    // Neither document should have been deleted.
    expect(Setup::find($setupId))->not->toBeNull();
    expect(SetupConfiguration::find($configurationId))->not->toBeNull();
});
