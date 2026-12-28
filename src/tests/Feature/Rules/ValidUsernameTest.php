<?php

use App\Rules\ValidUsername;
use Illuminate\Support\Facades\Validator;

dataset('valid usernames', [
    'simple username' => 'Michael38',
    'username with underscore' => 'rally_driver',
    'multiple groups' => 'a1_b2_c3',
    'numbers' => 'username123',
    'uppercase letters' => 'ACR_Setups',
]);

dataset('invalid usernames', [
    'contains spaces' => 'rally driver',
    'contains hyphens' => 'rally-driver',
    'consecutive underscores' => 'rally__driver',
    'starts with underscore' => '_rallydriver',
    'ends with underscore' => 'rallydriver_',
    'contains email address' => 'michael@example.com',
    'contains domain' => 'www.example.com',
    'contains slash' => 'rally/driver',
    'contains special characters' => 'rally!driver',
]);

it('accepts valid usernames', function (string $username) {
    $validator = Validator::make(
        ['username' => $username],
        ['username' => [new ValidUsername()]]
    );

    expect($validator->passes())->toBeTrue();
})->with('valid usernames');

it('rejects invalid usernames', function (string $username) {
    $validator = Validator::make(
        ['username' => $username],
        ['username' => [new ValidUsername()]]
    );

    expect($validator->passes())->toBeFalse();
})->with('invalid usernames');


it('provides a descriptive validation message', function () {
    $validator = Validator::make(
        ['username' => 'invalid-username'],
        ['username' => [new ValidUsername()]]
    );

    expect($validator->errors()->first('username'))
        ->toBe('The username may only contain letters, numbers, and single underscores between characters.');
});

