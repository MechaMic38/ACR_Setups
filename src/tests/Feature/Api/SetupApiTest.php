<?php

use App\Models\Location;
use App\Models\Setup;
use App\Models\SetupBlueprint;
use App\Models\User;
use App\Models\Vehicle;

function createApiSetup(
    ?User $user = null,
    ?Location $location = null,
    ?Vehicle $vehicle = null,
    array $attributes = [],
): Setup {
    $user ??= User::factory()->create();
    $location ??= Location::factory()->create();
    $vehicle ??= Vehicle::factory()->create();

    $blueprint = $vehicle->setupBlueprint()->first()
        ?? SetupBlueprint::factory()
            ->for($vehicle)
            ->create();

    return Setup::factory()
        ->for($user)
        ->for($location)
        ->for($vehicle)
        ->for($blueprint, 'blueprint')
        ->withConfiguration()
        ->create($attributes);
}

it('allows guests to retrieve a paginated list of setups', function () {
    $user = User::factory()->create();
    $location = Location::factory()->create();
    $vehicle = Vehicle::factory()->create();

    $blueprint = SetupBlueprint::factory()
        ->for($vehicle)
        ->create();

    // Create enough setups to produce two pages.
    foreach (range(1, 16) as $i) {
        Setup::factory()
            ->for($user)
            ->for($location)
            ->for($vehicle)
            ->for($blueprint, 'blueprint')
            ->withConfiguration()
            ->create();
    }

    $response = $this->getJson(route('api.setups.index'));

    $response
        ->assertOk()
        ->assertJsonCount(15, 'data')
        ->assertJsonPath('meta.current_page', 1)
        ->assertJsonPath('meta.per_page', 15)
        ->assertJsonPath('meta.total', 16)
        ->assertJsonStructure([
            'data' => [
                [
                    'id',
                    'surfaceCondition',
                    'createdAt',
                    'user',
                    'location',
                    'vehicle',
                    'blueprint_id',
                    'permissions' => [
                        'update',
                        'delete',
                    ],
                ],
            ],
            'links',
            'meta',
        ]);

    // Relationships not explicitly loaded by index().
    $response
        ->assertJsonMissingPath('data.0.configuration')
        ->assertJsonMissingPath('data.0.game_version')
        ->assertJsonMissingPath('data.0.needsRevision');

    // Guests cannot modify or delete setups.
    $response
        ->assertJsonPath('data.0.permissions.update', false)
        ->assertJsonPath('data.0.permissions.delete', false);
});
