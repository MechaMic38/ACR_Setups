<?php

use App\Enums\SurfaceConditionEnum;
use App\Enums\UserRole;
use App\Models\Setup;
use App\Models\SetupConfiguration;
use App\Models\User;
use Tests\Support\SetupTestData;

/*
|--------------------------------------------------------------------------
| Normal operations
|--------------------------------------------------------------------------
*/

it('creates a setup with a valid configuration', function () {
    [
        'user' => $user,
        'location' => $location,
        'vehicle' => $vehicle,
        'blueprint' => $blueprint,
        'gameVersion' => $gameVersion,
    ] = SetupTestData::createStoreContext();

    $configuration = SetupTestData::validConfiguration();
    $surfaceCondition = SurfaceConditionEnum::cases()[0]->value;

    $response = $this
        ->actingAs($user, 'sanctum')
        ->postJson(route('api.setups.store'), [
            'title' => 'Setup Title',
            'description' => 'Setup Description',
            'surface_condition' => $surfaceCondition,
            'location_id' => $location->id,
            'vehicle_id' => $vehicle->id,
            'configuration' => $configuration,
        ]);

    $response
        ->assertCreated()
        ->assertJsonStructure([
            'id',
            'title',
            'description',
            'surfaceCondition',
            'createdAt',
            'blueprint_id',
            'permissions' => [
                'update',
                'delete',
            ],
            'needsRevision',
        ])
        ->assertJsonPath('title', 'Setup Title')
        ->assertJsonPath('description', 'Setup Description')
        ->assertJsonPath('surfaceCondition', $surfaceCondition)
        ->assertJsonPath('blueprint_id', $blueprint->id)
        ->assertJsonPath('permissions.update', true)
        ->assertJsonPath('permissions.delete', true)
        ->assertJsonPath('needsRevision', false);

    // Retrieve the persisted setup and its configuration.
    $setup = Setup::with('configuration')
        ->findOrFail($response->json('id'));

    // Verify the setup references.
    $this->assertEquals($user->id, $setup->user_id);
    $this->assertEquals($location->id, $setup->location_id);
    $this->assertEquals($vehicle->id, $setup->vehicle_id);
    $this->assertEquals($blueprint->id, $setup->blueprint_id);
    $this->assertEquals($gameVersion->id, $setup->game_version_id);

    // Verify the configuration was persisted correctly.
    $this->assertNotNull($setup->configuration);

    $this->assertEquals(
        $configuration['tires'],
        $setup->configuration->tires
    );

    $this->assertEquals(
        $configuration['settings'],
        $setup->configuration->settings
    );
});

it('does not persist a setup when its configuration is invalid', function () {
    $context = SetupTestData::createStoreContext();
    $payload = SetupTestData::validStorePayload($context);

    // Select a disc incompatible with the existing caliper.
    $payload['configuration']['settings']['Brakes.FrontLeft.Disc'] =
        '267/175x11 P Type1';

    $setupsBefore = Setup::count();
    $configurationsBefore = SetupConfiguration::count();

    $this->actingAs($context['user'], 'sanctum')
        ->postJson(route('api.setups.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(
            'Brakes.FrontLeft.Caliper'
        );

    expect(Setup::count())->toBe($setupsBefore);
    expect(SetupConfiguration::count())->toBe($configurationsBefore);
});

/*
|--------------------------------------------------------------------------
| Permissions
|--------------------------------------------------------------------------
*/

it('does not allow guests to create setups', function () {
    $this->postJson(route('api.setups.store'))
        ->assertUnauthorized();
});

it('does not allow administrators to create setups', function () {
    $admin = User::factory()->create([
        'role' => UserRole::ADMIN,
    ]);

    $this->actingAs($admin, 'sanctum')
        ->postJson(route('api.setups.store'))
        ->assertForbidden();
});
