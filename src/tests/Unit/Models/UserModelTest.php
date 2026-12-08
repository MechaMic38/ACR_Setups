<?php

use App\Enums\UserRole;
use App\Models\User;

test('has the correct default attributes', function () {
    $user = new User();

    expect($user->role)->toBe(UserRole::USER);
});

test('casts surface condition to its enum', function () {
    $user = new User([
        'role' => UserRole::USER->value,
    ]);

    expect($user->role)->toBe(UserRole::USER);
});
