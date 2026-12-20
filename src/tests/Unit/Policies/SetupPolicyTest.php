<?php

use App\Enums\UserRole;
use App\Models\Setup;
use App\Models\User;
use App\Policies\SetupPolicy;

test('allows the user to create a setup', function () {
    $user = new User();
    $user->id = 'user-1';

    expect(
        (new SetupPolicy())->create($user)->allowed()
    )->toBeTrue();
});

test('denies the admin from creating a setup', function () {
    $user = new User();
    $user->id = 'user-1';
    $user->role = UserRole::ADMIN;

    expect(
        (new SetupPolicy())->create($user)->denied()
    )->toBeTrue();
});

test('allows the owner to update a setup', function () {
    $user = new User();
    $user->id = 'user-1';

    $setup = new Setup();
    $setup->user_id = 'user-1';

    expect(
        (new SetupPolicy())->update($user, $setup)->allowed()
    )->toBeTrue();
});

test('denies another user from updating a setup', function () {
    $user = new User();
    $user->id = 'user-1';

    $setup = new Setup();
    $setup->user_id = 'user-2';

    expect(
        (new SetupPolicy())->update($user, $setup)->denied()
    )->toBeTrue();
});

test('allows the owner to revise a setup', function () {
    $user = new User();
    $user->id = 'user-1';

    $setup = new Setup();
    $setup->user_id = 'user-1';

    expect(
        (new SetupPolicy())->revise($user, $setup)->allowed()
    )->toBeTrue();
});

test('denies another user from revising a setup', function () {
    $user = new User();
    $user->id = 'user-1';

    $setup = new Setup();
    $setup->user_id = 'user-2';

    expect(
        (new SetupPolicy())->revise($user, $setup)->denied()
    )->toBeTrue();
});

test('allows the owner to delete a setup', function () {
    $user = new User();
    $user->id = 'user-1';

    $setup = new Setup();
    $setup->user_id = 'user-1';

    expect(
        (new SetupPolicy())->delete($user, $setup)->allowed()
    )->toBeTrue();
});

test('denies another user from deleting a setup', function () {
    $user = new User();
    $user->id = 'user-1';

    $setup = new Setup();
    $setup->user_id = 'user-2';

    expect(
        (new SetupPolicy())->delete($user, $setup)->denied()
    )->toBeTrue();
});
