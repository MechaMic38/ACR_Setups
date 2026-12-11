<?php

use App\Enums\UserRole;
use App\Models\User;

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

/*
|--------------------------------------------------------------------------
| Normal operations
|--------------------------------------------------------------------------
*/

it('updates a user role successfully', function () {
    $user = User::factory()->create();

    $originalUsername = $user->username;
    $originalEmail = $user->email;
    $originalPassword = $user->password;

    $response = $this->patchJson(
        route('api.users.update', $user),
        [
            'role' => UserRole::ADMIN->value,

            // These fields are not editable through this endpoint.
            'username' => 'tampered-username',
            'email' => 'tampered@example.test',
            'password' => 'Another-Password-123!',
        ]
    );

    $user->refresh();

    $response
        ->assertOk()
        ->assertExactJson([
            'id' => $user->id,
            'username' => $originalUsername,
            'email' => $originalEmail,
            'role' => UserRole::ADMIN->value,
        ]);

    expect($user->role)->toBe(UserRole::ADMIN)
        ->and($user->username)->toBe($originalUsername)
        ->and($user->email)->toBe($originalEmail)
        ->and($user->password)->toBe($originalPassword);
});

/*
|--------------------------------------------------------------------------
| Validation
|--------------------------------------------------------------------------
*/

it('rejects invalid roles', function (mixed $role) {
    $user = User::factory()->create();

    $this->patchJson(
        route('api.users.update', $user),
        ['role' => $role]
    )
        ->assertUnprocessable()
        ->assertInvalid(['role']);
})->with([
    'unknown role' => ['moderator'],
    'non-string role' => [['admin']],
]);

it('does not modify the user when an invalid role is submitted', function () {
    $user = User::factory()->create();

    $originalRole = $user->role;

    $this->patchJson(
        route('api.users.update', $user),
        ['role' => 'moderator']
    )->assertUnprocessable();

    expect($user->fresh()->role)->toBe($originalRole);
});
