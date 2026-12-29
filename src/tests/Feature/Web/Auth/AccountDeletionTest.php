<?php

use App\Models\User;
use App\Notifications\ConfirmAccountDeletion;
use App\Services\UserService;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;

/*
|--------------------------------------------------------------------------
| Test helpers
|--------------------------------------------------------------------------
*/

function seedAccountDeletionRequestForControllerTest(
    User $user,
    ?CarbonImmutable $expiresAt = null,
): string {
    $token = bin2hex(random_bytes(32));

    $user->forceFill([
        'account_deletion_token_hash' => hash('sha256', $token),
        'account_deletion_email' => $user->email,
        'account_deletion_expires_at' => $expiresAt ?? now()->addMinutes(30),
    ])->save();

    return $token;
}

/*
|--------------------------------------------------------------------------
| Request deletion
|--------------------------------------------------------------------------
*/

test('an authenticated user can request account deletion', function () {
    Notification::fake();

    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $this->actingAs($user)
        ->post(route('settings.account.deletion.request'))
        ->assertSessionHas('status', 'account-deletion-link-sent');

    $user->refresh();

    expect($user->account_deletion_token_hash)->not->toBeNull()
        ->and($user->account_deletion_email)->toBe($user->email)
        ->and($user->account_deletion_expires_at)->not->toBeNull();

    Notification::assertSentOnDemand(
        ConfirmAccountDeletion::class,
        fn ($notification, $channels, $notifiable) =>
            $notifiable->routeNotificationFor('mail') === $user->email,
    );
});

test('requesting account deletion requires authentication', function () {
    $this->post(route('settings.account.deletion.request'))
        ->assertRedirect(route('login'));
});

/*
|--------------------------------------------------------------------------
| Show confirmation page
|--------------------------------------------------------------------------
*/

test('account deletion confirmation page can be displayed for a valid token', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForControllerTest($user);

    $this->get(route('account-deletion.show', [
        'token' => $token,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/confirm-account-deletion')
            ->where('token', $token)
            ->where('email', $user->email)
            ->where('isValid', true)
            ->where('status', null)
        );

    // Opening the link must not consume the token or delete the account.
    $user->refresh();

    expect($user->account_deletion_token_hash)
        ->toBe(hash('sha256', $token))
        ->and($user->account_deletion_email)->toBe($user->email)
        ->and(User::find($user->id))->not->toBeNull();
});

test('account deletion confirmation page displays an invalid token state', function () {
    $this->get(route('account-deletion.show', [
        'token' => 'invalid-token',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/confirm-account-deletion')
            ->where('token', 'invalid-token')
            ->where('email', null)
            ->where('isValid', false)
        );
});

/*
|--------------------------------------------------------------------------
| Confirm deletion
|--------------------------------------------------------------------------
*/

test('a guest can confirm account deletion', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForControllerTest($user);

    // UserService is already covered by its own tests.
    // Here we only verify that the controller delegates deletion correctly.
    $this->mock(UserService::class, function ($mock) use ($user) {
        $mock->shouldReceive('deleteUser')
            ->once()
            ->withArgs(fn (User $deletedUser) => $deletedUser->is($user));
    });

    $this->post(route('account-deletion.confirm', [
        'token' => $token,
    ]))
        ->assertRedirect(route('login'))
        ->assertSessionHas('status', 'account-deleted');

    $user->refresh();

    // The confirmation token is consumed.
    expect($user->account_deletion_token_hash)->toBeNull()
        ->and($user->account_deletion_email)->toBeNull()
        ->and($user->account_deletion_expires_at)->toBeNull();

    // The mocked UserService does not actually delete the account.
    expect(User::find($user->id))->not->toBeNull();

    $this->assertGuest();
});

test('an invalid confirmation token does not invoke account deletion', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $this->mock(UserService::class, function ($mock) {
        $mock->shouldNotReceive('deleteUser');
    });

    $token = 'invalid-token';

    $this->post(route('account-deletion.confirm', [
        'token' => $token,
    ]))
        ->assertRedirect(route('account-deletion.show', [
            'token' => $token,
        ]))
        ->assertSessionHas('status', 'account-deletion-invalid');

    expect(User::find($user->id))->not->toBeNull();

    $this->assertGuest();
});

/*
|--------------------------------------------------------------------------
| Authentication session handling
|--------------------------------------------------------------------------
*/

test('confirming deletion logs out the user whose account is being deleted', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForControllerTest($user);

    $this->mock(UserService::class, function ($mock) use ($user) {
        $mock->shouldReceive('deleteUser')
            ->once()
            ->withArgs(fn (User $deletedUser) => $deletedUser->is($user));
    });

    $this->actingAs($user)
        ->post(route('account-deletion.confirm', [
            'token' => $token,
        ]))
        ->assertRedirect(route('login'))
        ->assertSessionHas('status', 'account-deleted');

    $this->assertGuest();
});

test('confirming deletion does not log out an unrelated authenticated user', function () {
    $userToDelete = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $unrelatedUser = User::factory()->create();

    $token = seedAccountDeletionRequestForControllerTest($userToDelete);

    $this->mock(UserService::class, function ($mock) use ($userToDelete) {
        $mock->shouldReceive('deleteUser')
            ->once()
            ->withArgs(fn (User $deletedUser) => $deletedUser->is($userToDelete));
    });

    $this->actingAs($unrelatedUser)
        ->post(route('account-deletion.confirm', [
            'token' => $token,
        ]))
        ->assertRedirect(route('login'))
        ->assertSessionHas('status', 'account-deleted');

    $this->assertAuthenticatedAs($unrelatedUser);
});
