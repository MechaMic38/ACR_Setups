<?php

use App\Enums\UserRole;
use App\Models\User;

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

it('paginates users by default', function () {
    User::factory()->count(16)->create();

    $response = $this->getJson(route('api.users.index'));

    $response
        ->assertOk()
        ->assertJsonCount(15, 'data')
        ->assertJsonPath('meta.per_page', 15);
});

it('supports custom pagination size', function () {
    User::factory()->count(10)->create();

    $response = $this->getJson(
        route('api.users.index', ['per_page' => 5])
    );

    $response
        ->assertOk()
        ->assertJsonCount(5, 'data')
        ->assertJsonPath('meta.per_page', 5);
});

it('filters users by username', function () {
    $matchingUser = User::factory()->create([
        'username' => 'NeedleUsernameXYZ',
    ]);

    User::factory()->create([
        'username' => 'UnrelatedUsername',
    ]);

    $response = $this->getJson(
        route('api.users.index', ['username' => 'NeedleUsername'])
    );

    $response
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonFragment([
            'id' => $matchingUser->id,
            'username' => $matchingUser->username,
        ]);
});

it('filters users by email', function () {
    $matchingUser = User::factory()->create([
        'email' => 'unique-marker@example.test',
    ]);

    User::factory()->create([
        'email' => 'unrelated@example.test',
    ]);

    $response = $this->getJson(
        route('api.users.index', ['email' => 'unique-marker'])
    );

    $response
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonFragment([
            'id' => $matchingUser->id,
            'email' => $matchingUser->email,
        ]);
});

it('filters users by role', function () {
    $matchingUser = User::factory()->admin()->create();
    $regularUser = User::factory()->create();

    $response = $this->getJson(
        route('api.users.index', [
            'role' => UserRole::ADMIN->value,
        ])
    );

    $response
        ->assertOk()
        ->assertJsonFragment([
            'id' => $matchingUser->id,
            'role' => UserRole::ADMIN->value,
        ])
        ->assertJsonMissing([
            'id' => $regularUser->id,
        ]);
});

it('combines filters using AND logic', function () {
    $matchingUser = User::factory()->create([
        'username' => 'SpecialUsername',
        'email' => 'special@example.test',
    ]);

    User::factory()->create([
        'username' => 'SpeciamUsername',
        'email' => 'different@example.test',
    ]);

    User::factory()->create([
        'username' => 'DifferentUsername',
        'email' => 'speciam@example.test',
    ]);

    $response = $this->getJson(
        route('api.users.index', [
            'username' => 'Special',
            'email' => 'special',
            'role' => $matchingUser->role->value,
        ])
    );

    $response
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonFragment([
            'id' => $matchingUser->id,
        ]);
});

it('returns an empty collection when no users match', function () {
    $response = $this->getJson(
        route('api.users.index', ['username' => 'NonExistentUsername'])
    );

    $response
        ->assertOk()
        ->assertJsonCount(0, 'data');
});

it('rejects invalid index filters', function (array $query) {
    $this->getJson(route('api.users.index', $query))
        ->assertUnprocessable();
})->with([
    'per_page must be positive' => [['per_page' => 0]],
    'per_page cannot exceed 100' => [['per_page' => 101]],
    'per_page must be an integer' => [['per_page' => 'many']],
    'username must be a string' => [['username' => ['invalid']]],
    'username cannot exceed 100 characters' => [
        ['username' => str_repeat('a', 101)],
    ],
    'email must be a string' => [['email' => ['invalid']]],
    'email cannot exceed 100 characters' => [
        ['email' => str_repeat('a', 101)],
    ],
    'role must be a valid enum value' => [['role' => 'moderator']],
]);
