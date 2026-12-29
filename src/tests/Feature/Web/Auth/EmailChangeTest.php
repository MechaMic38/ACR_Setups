<?php

use App\Models\User;
use App\Notifications\EmailAddressChanged;
use App\Notifications\VerifyPendingEmailChange;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;

/*
|--------------------------------------------------------------------------
| Test helpers
|--------------------------------------------------------------------------
*/

function seedEmailChangeForControllerTest(
    User $user,
    string $pendingEmail = 'new@example.com',
    ?CarbonImmutable $expiresAt = null,
): string {
    $token = bin2hex(random_bytes(32));

    $user->forceFill([
        'pending_email' => $pendingEmail,
        'email_change_token_hash' => hash('sha256', $token),
        'email_change_expires_at' => $expiresAt ?? now()->addMinutes(30),
    ])->save();

    return $token;
}

/*
|--------------------------------------------------------------------------
| Show confirmation page
|--------------------------------------------------------------------------
*/

test('email change confirmation page can be displayed for a valid token', function () {
    $user = User::factory()->create([
        'email' => 'current@example.com',
    ]);

    $token = seedEmailChangeForControllerTest(
        $user,
        'new@example.com',
    );

    $response = $this->get(route('email-change.show', [
        'token' => $token,
    ]));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/confirm-email-change')
            ->where('token', $token)
            ->where('pendingEmail', 'new@example.com')
            ->where('isValid', true)
            ->where('status', null)
        );

    // Merely opening the link must not consume the token.
    $user->refresh();

    expect($user->email)->toBe('current@example.com')
        ->and($user->pending_email)->toBe('new@example.com')
        ->and($user->email_change_token_hash)->toBe(hash('sha256', $token));
});

test('email change confirmation page displays an invalid token state', function () {
    $response = $this->get(route('email-change.show', [
        'token' => 'invalid-token',
    ]));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/confirm-email-change')
            ->where('token', 'invalid-token')
            ->where('pendingEmail', null)
            ->where('isValid', false)
        );
});

/*
|--------------------------------------------------------------------------
| Confirm email change
|--------------------------------------------------------------------------
*/

test('a guest can confirm an email change and is redirected to login', function () {
    Notification::fake();

    $user = User::factory()->create([
        'email' => 'current@example.com',
    ]);

    $token = seedEmailChangeForControllerTest(
        $user,
        'new@example.com',
    );

    $this->post(route('email-change.confirm', [
        'token' => $token,
    ]))
        ->assertRedirect(route('login'))
        ->assertSessionHas('status', 'email-change-verified');

    $user->refresh();

    expect($user->email)->toBe('new@example.com')
        ->and($user->pending_email)->toBeNull()
        ->and($user->email_change_token_hash)->toBeNull();

    $this->assertGuest();

    Notification::assertSentOnDemand(
        EmailAddressChanged::class,
        fn ($notification, $channels, $notifiable) =>
            $notifiable->routeNotificationFor('mail') === 'current@example.com',
    );
});

test('an authenticated user is redirected to profile settings after confirming an email change', function () {
    Notification::fake();

    $user = User::factory()->create([
        'email' => 'current@example.com',
    ]);

    $token = seedEmailChangeForControllerTest(
        $user,
        'new@example.com',
    );

    $this->actingAs($user)
        ->post(route('email-change.confirm', [
            'token' => $token,
        ]))
        ->assertRedirect(route('settings.profile.edit'))
        ->assertSessionHas('status', 'email-change-verified');

    expect($user->fresh()->email)->toBe('new@example.com');

    $this->assertAuthenticatedAs($user);
});

test('an invalid email change token redirects back to the confirmation page', function () {
    $token = 'invalid-token';

    $this->post(route('email-change.confirm', [
        'token' => $token,
    ]))
        ->assertRedirect(route('email-change.show', [
            'token' => $token,
        ]))
        ->assertSessionHas('status', 'email-change-invalid');
});

test('an unavailable email change redirects back with an appropriate status', function () {
    Notification::fake();

    $user = User::factory()->create([
        'email' => 'current@example.com',
    ]);

    $token = seedEmailChangeForControllerTest(
        $user,
        'taken@example.com',
    );

    // Another account claims the address before confirmation.
    User::factory()->create([
        'email' => 'taken@example.com',
    ]);

    $this->post(route('email-change.confirm', [
        'token' => $token,
    ]))
        ->assertRedirect(route('email-change.show', [
            'token' => $token,
        ]))
        ->assertSessionHas('status', 'email-change-unavailable');

    $user->refresh();

    expect($user->email)->toBe('current@example.com')
        ->and($user->pending_email)->toBeNull()
        ->and($user->email_change_token_hash)->toBeNull();

    Notification::assertNothingSent();
});

/*
|--------------------------------------------------------------------------
| Resend confirmation
|--------------------------------------------------------------------------
*/

test('an authenticated user can request another email change confirmation link', function () {
    Notification::fake();

    $user = User::factory()->create([
        'email' => 'current@example.com',
    ]);

    seedEmailChangeForControllerTest(
        $user,
        'pending@example.com',
    );

    $this->actingAs($user)
        ->from(route('settings.profile.edit'))
        ->post(route('settings.profile.email.resend'))
        ->assertRedirect(route('settings.profile.edit'))
        ->assertSessionHas('status', 'email-change-link-sent');

    Notification::assertSentOnDemand(
        VerifyPendingEmailChange::class,
        fn ($notification, $channels, $notifiable) =>
            $notifiable->routeNotificationFor('mail') === 'pending@example.com',
    );
});

/*
|--------------------------------------------------------------------------
| Cancel pending change
|--------------------------------------------------------------------------
*/

test('an authenticated user can cancel a pending email change', function () {
    $user = User::factory()->create([
        'email' => 'current@example.com',
    ]);

    seedEmailChangeForControllerTest(
        $user,
        'pending@example.com',
    );

    $this->actingAs($user)
        ->from(route('settings.profile.edit'))
        ->delete(route('settings.profile.email.cancel'))
        ->assertRedirect(route('settings.profile.edit'))
        ->assertSessionHas('status', 'email-change-cancelled');

    $user->refresh();

    expect($user->email)->toBe('current@example.com')
        ->and($user->pending_email)->toBeNull()
        ->and($user->email_change_token_hash)->toBeNull()
        ->and($user->email_change_expires_at)->toBeNull();
});

/*
|--------------------------------------------------------------------------
| Authentication
|--------------------------------------------------------------------------
*/

test('resending and cancelling an email change require authentication', function () {
    $this->post(route('settings.profile.email.resend'))
        ->assertRedirect(route('login'));

    $this->delete(route('settings.profile.email.cancel'))
        ->assertRedirect(route('login'));
});
