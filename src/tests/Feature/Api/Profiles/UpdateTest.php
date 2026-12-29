<?php

use App\Models\User;
use App\Notifications\VerifyPendingEmailChange;
use Illuminate\Support\Facades\Notification;

test('profile information can be updated', function () {
    Notification::fake();

    $user = User::factory()->create();

    $currentEmail = $user->email;
    $originalVerifiedAt = $user->email_verified_at;

    $this->actingAs($user, 'sanctum')
        ->patchJson(route('api.profile.update'), [
            'username' => 'UpdatedUser',
            'email' => 'updated@example.com',
        ])
        ->assertOk();

    $user->refresh();

    expect($user->username)->toBe('UpdatedUser')
        ->and($user->email)->toBe($currentEmail)
        ->and($user->pending_email)->toBe('updated@example.com')
        ->and($user->email_verified_at->equalTo($originalVerifiedAt))->toBeTrue();

    Notification::assertSentOnDemand(
        VerifyPendingEmailChange::class,
        fn ($notification, $channels, $notifiable) =>
            $notifiable->routeNotificationFor('mail') === 'updated@example.com',
    );
});

test('non-lowercase email is not accepted', function () {
    $user = User::factory()->create();

    $this->actingAs($user, 'sanctum')
        ->patchJson(route('api.profile.update'), [
            'username' => 'UpdatedUser',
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
            'username' => 'UpdatedUser',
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
            'username' => 'UpdatedUser',
            'email' => $user->email,
        ])->assertSessionHasNoErrors();

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});
