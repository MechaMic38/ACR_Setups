<?php

use App\Models\User;
use Laravel\Sanctum\Sanctum;

test('profile page is displayed', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get(route('settings.profile.edit'));

    $response->assertOk();
});

test('profile information can be updated', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->patchJson('/api/profile', [
        'username' => 'Updated User',
        'email' => 'updated@example.com',
    ])->assertOk();

    $user->refresh();
    $this->assertSame('Updated User', $user->username);
    $this->assertSame('updated@example.com', $user->email);
    $this->assertNull($user->email_verified_at);
});

test('non-lowercase email is not accepted', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->patchJson('/api/profile', [
        'username' => 'Updated User',
        'email' => 'Updated@Example.com',
    ])->assertSessionHasNoErrors();

    expect($user->refresh()->email)->toBe($user->email);
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->patchJson('/api/profile', [
        'username' => 'Updated User',
        'email' => $user->email,
    ])->assertSessionHasNoErrors();

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('user can delete their account', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->deleteJson('/api/profile', ['password' => 'password'])->assertNoContent();
    expect($user->fresh())->toBeNull();
});

test('correct password must be provided to delete account', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->deleteJson('/api/profile', ['password' => 'wrong-password'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('password');

    expect($user->fresh())->not->toBeNull();
});
