<?php

use App\Models\User;
use App\Services\AccountDeletionService;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::resetPasswords());
});

test('reset password link screen can be rendered', function () {
    $response = $this->get(route('password.request'));

    $response->assertOk();
});

test('reset password link can be requested', function () {
    Notification::fake();

    $user = User::factory()->create();

    $this->post(route('password.email'), ['email' => $user->email]);

    Notification::assertSentTo($user, ResetPassword::class);
});

test('reset password screen can be rendered', function () {
    Notification::fake();

    $user = User::factory()->create();

    $this->post(route('password.email'), ['email' => $user->email]);

    Notification::assertSentTo($user, ResetPassword::class, function ($notification) {
        $response = $this->get(route('password.reset', $notification->token));

        $response->assertOk();

        return true;
    });
});

test('password can be reset with valid token', function () {
    Notification::fake();

    $user = User::factory()->create();

    $this->post(route('password.email'), ['email' => $user->email]);

    Notification::assertSentTo($user, ResetPassword::class, function ($notification) use ($user) {
        $response = $this->post(route('password.update'), [
            'token' => $notification->token,
            'email' => $user->email,
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('login'));

        return true;
    });
});

test('password cannot be reset with invalid token', function () {
    $user = User::factory()->create();

    $response = $this->post(route('password.update'), [
        'token' => 'invalid-token',
        'email' => $user->email,
        'password' => 'newpassword123',
        'password_confirmation' => 'newpassword123',
    ]);

    $response->assertSessionHasErrors('email');
});


test('password reset sets the password timestamp', function () {
    Notification::fake();

    $user = User::factory()->create([
        'password_set_at' => null,
    ]);

    // Simulate an existing pending account-deletion request.
    $deletionToken = bin2hex(random_bytes(32));

    $user->forceFill([
        'account_deletion_token_hash' => hash('sha256', $deletionToken),
        'account_deletion_email' => $user->email,
        'account_deletion_expires_at' => now()->addMinutes(30),
    ])->save();

    // Request the password reset link.
    $this->post(route('password.email'), [
        'email' => $user->email,
    ]);

    // Retrieve the generated reset notification.
    $resetNotification = null;

    Notification::assertSentTo(
        $user,
        ResetPassword::class,
        function ($notification) use (&$resetNotification) {
            $resetNotification = $notification;

            return true;
        },
    );

    $resetAt = now()->startOfSecond();
    $this->travelTo($resetAt);

    $this->post(route('password.update'), [
        'token' => $resetNotification->token,
        'email' => $user->email,
        'password' => 'NewPassword123!',
        'password_confirmation' => 'NewPassword123!',
    ])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('login'));

    $user->refresh();

    expect(Hash::check('NewPassword123!', $user->password))->toBeTrue()
        ->and($user->password_set_at->equalTo($resetAt))->toBeTrue()
        ->and($user->account_deletion_token_hash)->toBeNull()
        ->and($user->account_deletion_email)->toBeNull()
        ->and($user->account_deletion_expires_at)->toBeNull()
        ->and(app(AccountDeletionService::class)
            ->findPendingUser($deletionToken))->toBeNull();
});

