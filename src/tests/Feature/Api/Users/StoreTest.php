<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

/*
|--------------------------------------------------------------------------
| Normal operations
|--------------------------------------------------------------------------
*/

it('creates a user successfully', function () {
    $payload = [
        'username' => 'created-user',
        'email' => 'created-user@example.test',
        'password' => 'A-strong-Password-123!',
        'password_confirmation' => 'A-strong-Password-123!',
    ];

    $response = $this->postJson(
        route('api.users.store'),
        $payload
    );

    $createdUser = User::where('email', $payload['email'])->firstOrFail();

    $response
        ->assertCreated()
        ->assertExactJson([
            'id' => $createdUser->id,
            'username' => $payload['username'],
            'email' => $payload['email'],
            'role' => $createdUser->role->value,
        ]);

    expect(Hash::check($payload['password'], $createdUser->password))
        ->toBeTrue();

    expect($createdUser->password)
        ->not->toBe($payload['password']);

    // The model's default role should be applied.
    expect($createdUser->role->value)->toBe('user');
});

it('allows administrators to assign a role when creating a user', function () {
    $payload = [
        'username' => 'new-admin',
        'email' => 'new-admin@example.test',
        'password' => 'A-strong-Password-123!',
        'password_confirmation' => 'A-strong-Password-123!',
        'role' => UserRole::ADMIN->value,
    ];

    $response = $this->postJson(
        route('api.users.store'),
        $payload
    );

    $createdUser = User::where('email', $payload['email'])->firstOrFail();

    $response
        ->assertCreated()
        ->assertJsonPath('role', UserRole::ADMIN->value);

    expect($createdUser->role)->toBe(UserRole::ADMIN);
});

/*
|--------------------------------------------------------------------------
| Validation
|--------------------------------------------------------------------------
*/

it('requires username, email and password', function () {
    $this->postJson(route('api.users.store'), [])
        ->assertUnprocessable()
        ->assertInvalid([
            'username',
            'email',
            'password',
        ]);
});

it('rejects usernames longer than 255 characters', function () {
    $this->postJson(route('api.users.store'), [
        'username' => str_repeat('a', 256),
        'email' => 'user@example.test',
        'password' => 'A-strong-Password-123!',
    ])
        ->assertUnprocessable()
        ->assertInvalid(['username']);
});

it('rejects invalid email addresses', function (string $email) {
    $this->postJson(route('api.users.store'), [
        'username' => 'test-user',
        'email' => $email,
        'password' => 'A-strong-Password-123!',
    ])
        ->assertUnprocessable()
        ->assertInvalid(['email']);
})->with([
    'invalid format' => ['not-an-email'],
    'uppercase characters' => ['User@Example.test'],
]);

it('rejects emails longer than 255 characters', function () {
    $this->postJson(route('api.users.store'), [
        'username' => 'test-user',
        'email' => str_repeat('a', 245) . '@example.test',
        'password' => 'A-strong-Password-123!',
    ])
        ->assertUnprocessable()
        ->assertInvalid(['email']);
});

it('rejects an email address that is already registered', function () {
    $existingUser = User::factory()->create();

    $this->postJson(route('api.users.store'), [
        'username' => 'another-user',
        'email' => $existingUser->email,
        'password' => 'A-strong-Password-123!',
    ])
        ->assertUnprocessable()
        ->assertInvalid(['email']);
});

it('rejects invalid roles', function () {
    $this->postJson(route('api.users.store'), [
        'username' => 'test-user',
        'email' => 'test-user@example.test',
        'password' => 'A-strong-Password-123!',
        'role' => 'moderator',
    ])
        ->assertUnprocessable()
        ->assertInvalid(['role']);
});

it('rejects non-string passwords', function () {
    $this->postJson(route('api.users.store'), [
        'username' => 'test-user',
        'email' => 'test-user@example.test',
        'password' => 12345678,
    ])
        ->assertUnprocessable()
        ->assertInvalid(['password']);
});
