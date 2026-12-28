<?php

use App\Enums\UserRole;
use App\Models\Setup;
use App\Models\User;
use App\Services\UserService;
use Illuminate\Support\Facades\Hash;
use Tests\Support\SetupTestData;

it('creates a user with a hashed password', function () {
    // Arrange
    $password = 'test-password';

    $data = [
        'username' => 'test-user',
        'email' => 'test@example.com',
        'password' => $password,
    ];

    // Act
    $user = app(UserService::class)->createUser($data);

    // Assert
    expect($user)->toBeInstanceOf(User::class)
        ->and($user->exists)->toBeTrue()
        ->and($user->username)->toBe($data['username'])
        ->and($user->email)->toBe($data['email'])
        ->and($user->password)->not->toBe($password)
        ->and(Hash::check($password, $user->password))->toBeTrue();
});

it('creates an admin user', function () {
    // Arrange
    $password = 'test-password';

    $data = [
        'username' => 'test-user',
        'email' => 'test@example.com',
        'password' => $password,
    ];

    // Act
    $user = app(UserService::class)->createUser($data, UserRole::ADMIN);

    // Assert
    expect($user)->toBeInstanceOf(User::class)
        ->and($user->exists)->toBeTrue()
        ->and($user->username)->toBe($data['username'])
        ->and($user->email)->toBe($data['email'])
        ->and($user->password)->not->toBe($password)
        ->and(Hash::check($password, $user->password))->toBeTrue()
        ->and($user->role)->toBe(UserRole::ADMIN);
});

it('updates a user', function () {
    // Arrange
    $user = User::factory()->create();

    $data = [
        'username' => 'updated-user',
        'email' => 'updated@example.com',
    ];

    // Act
    $updatedUser = app(UserService::class)->updateUser($user, $data);

    // Assert
    $updatedUser = $updatedUser->fresh();

    expect($updatedUser->username)->toBe($data['username'])
        ->and($updatedUser->email)->toBe($data['email']);
});

it('hashes the password when updating a user password', function () {
    // Arrange
    $user = User::factory()->create();
    $password = 'new-test-password';

    // Act
    $updatedUser = app(UserService::class)->updateUser(
        $user,
        ['password' => $password]
    );

    // Assert
    expect(Hash::check($password, $updatedUser->fresh()->password))
        ->toBeTrue();
});

it('deletes a user', function () {
    // Arrange
    $user = User::factory()->create();
    $userId = $user->getKey();

    // Act
    app(UserService::class)->deleteUser($user);

    // Assert
    expect(User::find($userId))->toBeNull();
});

it('deletes a user and all their setups and configurations', function () {
    // Arrange
    $user = User::factory()->create();

    // Create three setups for the user being deleted.
    $setups = collect(range(1, 3))
        ->map(fn () => SetupTestData::createSetup($user));

    // Keep references to their configurations.
    $configurations = $setups->map(
        fn (Setup $setup) => $setup->configuration()->firstOrFail()
    );

    // Act
    app(UserService::class)->deleteUser($user);

    // Assert
    expect(User::find($user->id))->toBeNull();

    foreach ($setups as $setup) {
        expect(Setup::find($setup->id))->toBeNull();
    }

    foreach ($configurations as $configuration) {
        expect(
            $configuration::find($configuration->id)
        )->toBeNull();
    }
});
