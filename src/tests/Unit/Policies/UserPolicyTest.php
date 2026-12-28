<?php

use App\Enums\UserRole;
use App\Models\User;
use App\Policies\UserPolicy;

test('allows the admin to create a user', function () {
    $user = new User();
    $user->id = 'user-1';
    $user->role = UserRole::ADMIN;

    expect(
        (new UserPolicy())->create($user)->allowed()
    )->toBeTrue();
});

test('allows the admin to update a user', function () {
    $user = new User();
    $user->id = 'user-1';
    $user->role = UserRole::ADMIN;

    $otherUser = new User();
    $otherUser->id = 'user-2';

    expect(
        (new UserPolicy())->update($user, $otherUser)->allowed()
    )->toBeTrue();
});

test('allows the admin to delete a user', function () {
    $user = new User();
    $user->id = 'user-1';
    $user->role = UserRole::ADMIN;

    $otherUser = new User();
    $otherUser->id = 'user-2';

    expect(
        (new UserPolicy())->delete($user, $otherUser)->allowed()
    )->toBeTrue();
});

test('prevents the admin from deleting a protected user', function () {
    $user = new User();
    $user->id = 'user-1';
    $user->role = UserRole::ADMIN;

    $otherUser = new User();
    $otherUser->id = 'user-2';
    $otherUser->is_protected = true;

    expect(
        (new UserPolicy())->delete($user, $otherUser)->allowed()
    )->toBeFalse();
});

test('allows the user to update its own profile', function () {
    $user = new User();
    $user->id = 'user-1';

    $otherUser = new User();
    $otherUser->id = 'user-1';

    expect(
        (new UserPolicy())->update($user, $otherUser)->allowed()
    )->toBeTrue();
});

test('allows the user to delete its own profile', function () {
    $user = new User();
    $user->id = 'user-1';

    $otherUser = new User();
    $otherUser->id = 'user-1';

    expect(
        (new UserPolicy())->delete($user, $otherUser)->allowed()
    )->toBeTrue();
});
