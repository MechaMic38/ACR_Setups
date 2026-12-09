<?php

use App\Models\Location;
use App\Models\User;
use App\Models\Vehicle;
use Tests\Support\SetupTestData;

it('allows guests to retrieve a paginated list of setups', function () {
    // Create enough setups to produce two pages.
    foreach (range(1, 16) as $i) {
        SetupTestData::createSetup();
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

it('allows specifying the number of setups per page', function () {
    foreach (range(1, 5) as $i) {
        SetupTestData::createSetup();
    }

    $response = $this->getJson(route('api.setups.index', [
        'per_page' => 2,
    ]));

    $response
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('meta.current_page', 1)
        ->assertJsonPath('meta.per_page', 2)
        ->assertJsonPath('meta.total', 5)
        ->assertJsonPath('meta.last_page', 3);
});

it('filters setups by user, location and vehicle', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();

    $locationA = Location::factory()->create();
    $locationB = Location::factory()->create();

    $vehicleA = Vehicle::factory()->create();
    $vehicleB = Vehicle::factory()->create();

    // Matches all three filters.
    $target = SetupTestData::createSetup($userA, $locationA, $vehicleA);

    // Matches only the user.
    $sameUser = SetupTestData::createSetup($userA, $locationB, $vehicleB);

    // Matches only the location.
    $sameLocation = SetupTestData::createSetup($userB, $locationA, $vehicleB);

    // Matches only the vehicle.
    $sameVehicle = SetupTestData::createSetup($userB, $locationB, $vehicleA);

    // User filter.
    $this->getJson(route('api.setups.index', [
        'user_id' => $userA->id,
    ]))
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonFragment(['id' => $target->id])
        ->assertJsonFragment(['id' => $sameUser->id]);

    // Location filter.
    $this->getJson(route('api.setups.index', [
        'location_id' => $locationA->id,
    ]))
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonFragment(['id' => $target->id])
        ->assertJsonFragment(['id' => $sameLocation->id]);

    // Vehicle filter.
    $this->getJson(route('api.setups.index', [
        'vehicle_id' => $vehicleA->id,
    ]))
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonFragment(['id' => $target->id])
        ->assertJsonFragment(['id' => $sameVehicle->id]);

    // Combined filters.
    $this->getJson(route('api.setups.index', [
        'user_id' => $userA->id,
        'location_id' => $locationA->id,
        'vehicle_id' => $vehicleA->id,
    ]))
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $target->id);
});

it('returns an empty collection when no setups match the filters', function () {
    $user = User::factory()->create();

    $response = $this->getJson(route('api.setups.index', [
        'user_id' => $user->id,
    ]));

    $response
        ->assertOk()
        ->assertJsonCount(0, 'data')
        ->assertJsonPath('meta.total', 0);
});
