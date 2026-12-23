<?php

use App\Models\User;

test('profile information can be updated', function () {
    $user = User::factory()->create();

    $this->actingAs($user, 'sanctum')
        ->patchJson(route('api.profile.update'), [
            'username' => 'Updated User',
            'email' => 'updated@example.com',
        ])->assertOk();

    $user->refresh();

    expect($user->username)->toBe('Updated User');
    expect($user->email)->toBe('updated@example.com');
    expect($user->email_verified_at)->toBeNull();
});

test('non-lowercase email is not accepted', function () {
    $user = User::factory()->create();

    $this->actingAs($user, 'sanctum')
        ->patchJson(route('api.profile.update'), [
            'username' => 'Updated User',
            'email' => 'Updated@Example.com',
        ])->assertSessionHasNoErrors();

    expect($user->refresh()->email)->toBe($user->email);
});

test('refuses already existing username, if not belonging to the user itself', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create(['username' => "MechaMic_38"]);

    $this->actingAs($user, 'sanctum')
        ->patchJson(route('api.profile.update'), [
            'username' => 'MechaMic_38',
            'email' => 'updated@example.com',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('username');

    expect($user->refresh()->username)->toBe($user->username);
});

test('refuses already existing email, if not belonging to the user itself', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create(['email' => "mecha@example.com"]);

    $this->actingAs($user, 'sanctum')
        ->patchJson(route('api.profile.update'), [
            'username' => 'Updated User',
            'email' => 'mecha@example.com',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('email');

    expect($user->refresh()->email)->toBe($user->email);
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->create();

    $this->actingAs($user, 'sanctum')
        ->patchJson(route('api.profile.update'), [
            'username' => 'Updated User',
            'email' => $user->email,
        ])->assertSessionHasNoErrors();

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});
