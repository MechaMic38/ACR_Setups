<?php

use App\Models\User;
use Tests\Support\SetupTestData;

it('allows guests to retrieve an individual setup with its relationships', function () {
    $setup = SetupTestData::createSetup();

    $response = $this->getJson(
        route('api.setups.show', $setup)
    );

    $response
        ->assertOk()
        ->assertJsonStructure([
            'id',
            'surfaceCondition',
            'createdAt',
            'user' => ['id'],
            'location' => ['id'],
            'vehicle' => ['id'],
            'configuration' => [],
            'game_version' => ['id'],
            'blueprint_id',
            'permissions' => [
                'update',
                'delete',
            ],
        ])
        ->assertJsonPath('id', $setup->id)
        ->assertJsonPath('user.id', $setup->user_id)
        ->assertJsonPath('location.id', $setup->location_id)
        ->assertJsonPath('vehicle.id', $setup->vehicle_id)
        ->assertJsonPath('blueprint_id', $setup->blueprint_id)
        ->assertJsonPath('permissions.update', false)
        ->assertJsonPath('permissions.delete', false)
        ->assertJsonMissingPath('needsRevision');
});

it('reports the correct permissions to the setup owner', function () {
    $user = User::factory()->create();

    $setup = SetupTestData::createSetup(user: $user);

    $response = $this
        ->actingAs($user, 'sanctum')
        ->getJson(route('api.setups.show', $setup));

    $response
        ->assertOk()
        ->assertJsonPath('permissions.update', true)
        ->assertJsonPath('permissions.delete', true)
        ->assertJsonPath('needsRevision', $setup->needs_revision);
});

it('does not grant permissions to users who do not own the setup', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();

    $setup = SetupTestData::createSetup(user: $owner);

    $response = $this
        ->actingAs($otherUser, 'sanctum')
        ->getJson(route('api.setups.show', $setup));

    $response
        ->assertOk()
        ->assertJsonPath('permissions.update', false)
        ->assertJsonPath('permissions.delete', false)
        ->assertJsonMissingPath('needsRevision');
});
