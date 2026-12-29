<?php

use App\Models\User;
use App\Notifications\ConfirmAccountDeletion;
use App\Services\AccountDeletionService;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

/*
|--------------------------------------------------------------------------
| Test helpers
|--------------------------------------------------------------------------
*/

function seedAccountDeletionRequestForTest(
    User $user,
    ?string $email = null,
    ?CarbonImmutable $expiresAt = null,
): string {
    $token = bin2hex(random_bytes(32));

    $user->forceFill([
        'account_deletion_token_hash' => hash('sha256', $token),
        'account_deletion_email' => $email ?? $user->email,
        'account_deletion_expires_at' => $expiresAt ?? now()->addMinutes(30),
    ])->save();

    return $token;
}

/**
 * Retrieve the raw token from the account-deletion notification.
 *
 * When multiple notifications have been sent to the same address,
 * the expected hash identifies the specific notification we need.
 */
function getAccountDeletionTokenFromNotification(
    string $recipient,
    ?string $expectedHash = null,
): string {
    $token = null;

    Notification::assertSentOnDemand(
        ConfirmAccountDeletion::class,
        function ($notification, $channels, $notifiable) use (
            $recipient,
            $expectedHash,
            &$token,
        ): bool {
            if ($notifiable->routeNotificationFor('mail') !== $recipient) {
                return false;
            }

            $actionUrl = $notification->toMail($notifiable)->actionUrl;

            preg_match('/[a-f0-9]{64}/i', $actionUrl, $matches);

            $candidate = $matches[0] ?? null;

            if (! is_string($candidate)) {
                return false;
            }

            if (
                $expectedHash !== null &&
                ! hash_equals($expectedHash, hash('sha256', $candidate))
            ) {
                return false;
            }

            $token = $candidate;

            return true;
        },
    );

    if (! is_string($token)) {
        throw new RuntimeException('Could not retrieve the account-deletion token.');
    }

    return $token;
}

/*
|--------------------------------------------------------------------------
| Request
|--------------------------------------------------------------------------
*/

test('request creates a deletion request for an eligible account', function () {
    Notification::fake();

    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $requestedAt = now();

    $this->travelTo($requestedAt);

    app(AccountDeletionService::class)->request($user);

    $user->refresh();

    $token = getAccountDeletionTokenFromNotification($user->email);

    expect($user->account_deletion_token_hash)
        ->toBe(hash('sha256', $token))
        ->and($user->account_deletion_token_hash)
        ->not->toBe($token)
        ->and($user->account_deletion_email)
        ->toBe($user->email)
        ->and($user->account_deletion_expires_at)->not->toBeNull();

    Notification::assertSentOnDemand(
        ConfirmAccountDeletion::class,
        fn ($notification, $channels, $notifiable) =>
            $notifiable->routeNotificationFor('mail') === $user->email,
    );
});

test('request refuses accounts that already have a password', function () {
    Notification::fake();

    $user = User::factory()->create([
        'password_set_at' => now(),
        'email_verified_at' => now(),
    ]);

    expect(
        fn () => app(AccountDeletionService::class)->request($user),
    )->toThrow(ValidationException::class);

    $user->refresh();

    expect($user->account_deletion_token_hash)->toBeNull()
        ->and($user->account_deletion_email)->toBeNull()
        ->and($user->account_deletion_expires_at)->toBeNull();

    Notification::assertNothingSent();
});

test('request refuses accounts with an unverified email address', function () {
    Notification::fake();

    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => null,
    ]);

    expect(
        fn () => app(AccountDeletionService::class)->request($user),
    )->toThrow(ValidationException::class);

    Notification::assertNothingSent();
});

test('request replaces a previously issued deletion token', function () {
    Notification::fake();

    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $service = app(AccountDeletionService::class);

    // Issue the first token.
    $service->request($user);

    $user->refresh();

    $oldToken = getAccountDeletionTokenFromNotification(
        $user->email,
        $user->account_deletion_token_hash,
    );

    // A second request must invalidate the first token.
    $service->request($user);

    $user->refresh();

    $newToken = getAccountDeletionTokenFromNotification(
        $user->email,
        $user->account_deletion_token_hash,
    );

    expect($newToken)->not->toBe($oldToken)
        ->and($service->findPendingUser($oldToken))->toBeNull()
        ->and($service->findPendingUser($newToken)?->is($user))->toBeTrue();
});

/*
|--------------------------------------------------------------------------
| Active request
|--------------------------------------------------------------------------
*/

test('has active request returns true for an eligible unexpired request', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    seedAccountDeletionRequestForTest($user);

    expect(
        app(AccountDeletionService::class)->hasActiveRequest($user),
    )->toBeTrue();
});

test('has active request returns false when no request exists', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    expect(
        app(AccountDeletionService::class)->hasActiveRequest($user),
    )->toBeFalse();
});

test('has active request returns false when the request has expired', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    seedAccountDeletionRequestForTest(
        $user,
        expiresAt: now()->subSecond(),
    );

    expect(
        app(AccountDeletionService::class)->hasActiveRequest($user),
    )->toBeFalse();
});

test('has active request returns false when the account email has changed', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    seedAccountDeletionRequestForTest($user);

    $user->forceFill([
        'email' => 'different@example.com',
    ])->save();

    expect(
        app(AccountDeletionService::class)->hasActiveRequest($user->fresh()),
    )->toBeFalse();
});

test('has active request returns false when a password has been set', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    seedAccountDeletionRequestForTest($user);

    $user->forceFill([
        'password_set_at' => now(),
    ])->save();

    expect(
        app(AccountDeletionService::class)->hasActiveRequest($user->fresh()),
    )->toBeFalse();
});

test('has active request returns false when the email is no longer verified', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    seedAccountDeletionRequestForTest($user);

    $user->forceFill([
        'email_verified_at' => null,
    ])->save();

    expect(
        app(AccountDeletionService::class)->hasActiveRequest($user->fresh()),
    )->toBeFalse();
});

/*
|--------------------------------------------------------------------------
| Find pending user
|--------------------------------------------------------------------------
*/

test('find pending user returns the account associated with a valid token', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForTest($user);

    $pendingUser = app(AccountDeletionService::class)->findPendingUser($token);

    expect($pendingUser?->is($user))->toBeTrue();
});

test('find pending user rejects malformed and unknown tokens', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    seedAccountDeletionRequestForTest($user);

    $service = app(AccountDeletionService::class);

    expect($service->findPendingUser('invalid-token'))->toBeNull()
        ->and($service->findPendingUser(str_repeat('a', 64)))->toBeNull();
});

test('find pending user rejects expired tokens', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForTest(
        $user,
        expiresAt: now()->subSecond(),
    );

    expect(
        app(AccountDeletionService::class)->findPendingUser($token),
    )->toBeNull();
});

test('find pending user rejects tokens bound to a different email address', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForTest($user);

    $user->forceFill([
        'email' => 'different@example.com',
    ])->save();

    expect(
        app(AccountDeletionService::class)->findPendingUser($token),
    )->toBeNull();
});

test('find pending user rejects accounts that have since set a password', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForTest($user);

    $user->forceFill([
        'password_set_at' => now(),
    ])->save();

    expect(
        app(AccountDeletionService::class)->findPendingUser($token),
    )->toBeNull();
});

/*
|--------------------------------------------------------------------------
| Consume
|--------------------------------------------------------------------------
*/

test('consume clears a valid token and returns the account to be deleted', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForTest($user);

    $deletedAccount = app(AccountDeletionService::class)->consume($token);

    $user->refresh();

    expect($deletedAccount)->not->toBeNull()
        ->and($deletedAccount->is($user))->toBeTrue()
        ->and($user->account_deletion_token_hash)->toBeNull()
        ->and($user->account_deletion_email)->toBeNull()
        ->and($user->account_deletion_expires_at)->toBeNull();

    // Consuming the token does not itself delete the account.
    expect(User::find($user->id))->not->toBeNull();
});

test('consume only succeeds once for a given token', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForTest($user);

    $service = app(AccountDeletionService::class);

    expect($service->consume($token))->not->toBeNull()
        ->and($service->consume($token))->toBeNull();
});

test('consume returns null for an invalid token', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    seedAccountDeletionRequestForTest($user);

    expect(
        app(AccountDeletionService::class)->consume('invalid-token'),
    )->toBeNull();

    expect(User::find($user->id))->not->toBeNull();
});

test('consume returns null for an expired token', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForTest(
        $user,
        expiresAt: now()->subSecond(),
    );

    expect(
        app(AccountDeletionService::class)->consume($token),
    )->toBeNull();

    // The failed attempt must not consume or delete the account.
    $user->refresh();

    expect($user->account_deletion_token_hash)->toBe(hash('sha256', $token))
        ->and(User::find($user->id))->not->toBeNull();
});

test('consume returns null when the account email has changed', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForTest($user);

    $user->forceFill([
        'email' => 'different@example.com',
    ])->save();

    expect(
        app(AccountDeletionService::class)->consume($token),
    )->toBeNull();

    expect(User::find($user->id))->not->toBeNull();
});

test('consume returns null when a password has been set after the request', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForTest($user);

    $user->forceFill([
        'password_set_at' => now(),
    ])->save();

    expect(
        app(AccountDeletionService::class)->consume($token),
    )->toBeNull();

    expect(User::find($user->id))->not->toBeNull();
});

test('consume returns null when the email is no longer verified', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
        'email_verified_at' => now(),
    ]);

    $token = seedAccountDeletionRequestForTest($user);

    $user->forceFill([
        'email_verified_at' => null,
    ])->save();

    expect(
        app(AccountDeletionService::class)->consume($token),
    )->toBeNull();

    expect(User::find($user->id))->not->toBeNull();
});
