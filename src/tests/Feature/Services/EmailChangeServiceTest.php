<?php

use App\Models\User;
use App\Notifications\EmailAddressChanged;
use App\Notifications\VerifyPendingEmailChange;
use App\Services\EmailChangeService;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Events\Verified;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

/*
|--------------------------------------------------------------------------
| Test helpers
|--------------------------------------------------------------------------
*/

function seedEmailChangeForTest(
    User $user,
    string $email,
    ?CarbonImmutable $expiresAt = null,
): string {
    $token = bin2hex(random_bytes(32));

    $user->forceFill([
        'pending_email' => $email,
        'email_change_token_hash' => hash('sha256', $token),
        'email_change_expires_at' => $expiresAt ?? now()->addMinutes(30),
    ])->save();

    return $token;
}

/**
 * Retrieve the raw verification token from the notification's action URL.
 */
function getEmailChangeTokenFromNotification(string $recipient): string
{
    $token = null;

    Notification::assertSentOnDemand(
        VerifyPendingEmailChange::class,
        function ($notification, $channels, $notifiable) use ($recipient, &$token): bool {
            if ($notifiable->routeNotificationFor('mail') !== $recipient) {
                return false;
            }

            $actionUrl = $notification->toMail($notifiable)->actionUrl;

            preg_match('/[a-f0-9]{64}/i', $actionUrl, $matches);

            $token = $matches[0] ?? null;

            return $token !== null;
        },
    );

    if (! is_string($token)) {
        throw new RuntimeException('Could not retrieve the email-change token.');
    }

    return $token;
}

/*
|--------------------------------------------------------------------------
| Request
|--------------------------------------------------------------------------
*/

test('an email change request creates a normalized pending email change', function () {
    Notification::fake();

    $user = User::factory()->create([
        'email' => 'current@example.com',
    ]);

    $requestedAt = now();
    $this->travelTo($requestedAt);

    app(EmailChangeService::class)->request(
        $user,
        '  New.Email@Example.com  ',
    );

    $token = getEmailChangeTokenFromNotification('new.email@example.com');

    $user->refresh();

    expect($user->email)->toBe('current@example.com')
        ->and($user->email_verified_at)->not->toBeNull()
        ->and($user->pending_email)->toBe('new.email@example.com')
        ->and($user->email_change_token_hash)->toBe(hash('sha256', $token))
        ->and($user->email_change_token_hash)->not->toBe($token)
        ->and($user->email_change_expires_at)->not->toBeNull();
});

test('requesting the current email does not cancel an existing pending change', function () {
    Notification::fake();

    $user = User::factory()->create([
        'email' => 'current@example.com',
    ]);

    $token = seedEmailChangeForTest(
        $user,
        'pending@example.com',
    );

    app(EmailChangeService::class)->request(
        $user,
        'CURRENT@example.com',
    );

    $user->refresh();

    expect($user->email)->toBe('current@example.com')
        ->and($user->pending_email)->toBe('pending@example.com')
        ->and($user->email_change_token_hash)->toBe(hash('sha256', $token));

    Notification::assertNothingSent();
});

test('request refuses an email already belonging to another account', function () {
    Notification::fake();

    $user = User::factory()->create();
    User::factory()->create([
        'email' => 'taken@example.com',
    ]);

    expect(
        fn () => app(EmailChangeService::class)->request(
            $user,
            'taken@example.com',
        )
    )->toThrow(ValidationException::class);

    expect($user->fresh()->pending_email)->toBeNull();

    Notification::assertNothingSent();
});

test('request refuses an email already reserved by another pending change', function () {
    Notification::fake();

    $user = User::factory()->create();
    $otherUser = User::factory()->create();

    seedEmailChangeForTest($otherUser, 'reserved@example.com');

    expect(
        fn () => app(EmailChangeService::class)->request(
            $user,
            'reserved@example.com',
        )
    )->toThrow(ValidationException::class);

    expect($user->fresh()->pending_email)->toBeNull();

    Notification::assertNothingSent();
});

test('request clears an expired reservation before reserving the same email', function () {
    Notification::fake();

    $expiredUser = User::factory()->create();
    $user = User::factory()->create();

    $expiredToken = seedEmailChangeForTest(
        $expiredUser,
        'available@example.com',
        now()->subMinute(),
    );

    app(EmailChangeService::class)->request(
        $user,
        'available@example.com',
    );

    $expiredUser->refresh();
    $user->refresh();

    expect($expiredUser->pending_email)->toBeNull()
        ->and($expiredUser->email_change_token_hash)->toBeNull()
        ->and($expiredUser->email_change_expires_at)->toBeNull()
        ->and($user->pending_email)->toBe('available@example.com')
        ->and(app(EmailChangeService::class)->findPendingUser($expiredToken))->toBeNull();
});

/*
|--------------------------------------------------------------------------
| Replacing and resending
|--------------------------------------------------------------------------
*/

test('requesting another email replaces the existing pending change', function () {
    Notification::fake();

    $user = User::factory()->create();

    $oldToken = seedEmailChangeForTest(
        $user,
        'first@example.com',
    );

    app(EmailChangeService::class)->request(
        $user,
        'second@example.com',
    );

    $newToken = getEmailChangeTokenFromNotification('second@example.com');

    $user->refresh();

    expect($user->pending_email)->toBe('second@example.com')
        ->and($user->email_change_token_hash)->toBe(hash('sha256', $newToken))
        ->and($user->email_change_token_hash)->not->toBe(hash('sha256', $oldToken))
        ->and(app(EmailChangeService::class)->findPendingUser($oldToken))->toBeNull();
});

test('resend refuses when there is no pending email change', function () {
    Notification::fake();

    $user = User::factory()->create();

    expect(
        fn () => app(EmailChangeService::class)->resend($user)
    )->toThrow(ValidationException::class);

    Notification::assertNothingSent();
});

test('resend generates a new token for the existing pending email', function () {
    Notification::fake();

    $user = User::factory()->create();

    $oldToken = seedEmailChangeForTest(
        $user,
        'pending@example.com',
    );

    app(EmailChangeService::class)->resend($user);

    $newToken = getEmailChangeTokenFromNotification('pending@example.com');

    $user->refresh();

    expect($user->pending_email)->toBe('pending@example.com')
        ->and($user->email_change_token_hash)->toBe(hash('sha256', $newToken))
        ->and($user->email_change_token_hash)->not->toBe(hash('sha256', $oldToken))
        ->and(app(EmailChangeService::class)->findPendingUser($oldToken))->toBeNull()
        ->and(app(EmailChangeService::class)->findPendingUser($newToken)?->is($user))->toBeTrue();
});

/*
|--------------------------------------------------------------------------
| Cancel
|--------------------------------------------------------------------------
*/

test('cancel clears all pending email change data', function () {
    $user = User::factory()->create();

    seedEmailChangeForTest(
        $user,
        'pending@example.com',
    );

    app(EmailChangeService::class)->cancel($user);

    $user->refresh();

    expect($user->pending_email)->toBeNull()
        ->and($user->email_change_token_hash)->toBeNull()
        ->and($user->email_change_expires_at)->toBeNull();
});

/*
|--------------------------------------------------------------------------
| Find pending user
|--------------------------------------------------------------------------
*/

test('find pending user returns the user associated with a valid token', function () {
    $user = User::factory()->create();

    $token = seedEmailChangeForTest(
        $user,
        'pending@example.com',
    );

    expect(
        app(EmailChangeService::class)->findPendingUser($token)?->is($user)
    )->toBeTrue();
});

test('find pending user rejects malformed and unknown tokens', function () {
    $user = User::factory()->create();

    $token = seedEmailChangeForTest(
        $user,
        'pending@example.com',
    );

    $service = app(EmailChangeService::class);

    expect($service->findPendingUser('invalid-token'))->toBeNull()
        ->and($service->findPendingUser(str_repeat('a', 64)))->toBeNull();
});

test('find pending user rejects expired tokens', function () {
    $user = User::factory()->create();

    $token = seedEmailChangeForTest(
        $user,
        'pending@example.com',
        now()->subSecond(),
    );

    expect(
        app(EmailChangeService::class)->findPendingUser($token)
    )->toBeNull();
});

/*
|--------------------------------------------------------------------------
| Confirm
|--------------------------------------------------------------------------
*/

test('confirm updates the email and verifies it', function () {
    Event::fake([Verified::class]);
    Notification::fake();

    $user = User::factory()->create([
        'email' => 'current@example.com',
    ]);

    $token = seedEmailChangeForTest(
        $user,
        'new@example.com',
    );

    $updatedUser = app(EmailChangeService::class)->confirm($token);

    $user->refresh();

    expect($updatedUser)->not->toBeNull()
        ->and($user->email)->toBe('new@example.com')
        ->and($user->email_verified_at)->not->toBeNull()
        ->and($user->pending_email)->toBeNull()
        ->and($user->email_change_token_hash)->toBeNull()
        ->and($user->email_change_expires_at)->toBeNull();

    Event::assertDispatched(
        Verified::class,
        fn (Verified $event) => $event->user->is($user),
    );

    Notification::assertSentOnDemand(
        EmailAddressChanged::class,
        fn ($notification, $channels, $notifiable) =>
            $notifiable->routeNotificationFor('mail') === 'current@example.com',
    );

    // A confirmed token must not be reusable.
    expect(app(EmailChangeService::class)->confirm($token))->toBeNull();
});

test('confirm returns null for an invalid token', function () {
    $user = User::factory()->create();

    seedEmailChangeForTest(
        $user,
        'pending@example.com',
    );

    $updatedUser = app(EmailChangeService::class)->confirm('invalid-token');

    expect($updatedUser)->toBeNull()
        ->and($user->fresh()->email)->toBe($user->email)
        ->and($user->fresh()->pending_email)->toBe('pending@example.com');
});

test('confirm returns null for an expired token', function () {
    $user = User::factory()->create();

    $token = seedEmailChangeForTest(
        $user,
        'pending@example.com',
        now()->subSecond(),
    );

    $updatedUser = app(EmailChangeService::class)->confirm($token);

    expect($updatedUser)->toBeNull()
        ->and($user->fresh()->email)->toBe($user->email)
        ->and($user->fresh()->pending_email)->toBe('pending@example.com');
});

test('confirm cancels the pending change if the email is no longer available', function () {
    Notification::fake();

    $user = User::factory()->create([
        'email' => 'current@example.com',
    ]);

    $token = seedEmailChangeForTest(
        $user,
        'taken@example.com',
    );

    User::factory()->create([
        'email' => 'taken@example.com',
    ]);

    expect(
        fn () => app(EmailChangeService::class)->confirm($token)
    )->toThrow(ValidationException::class);

    $user->refresh();

    expect($user->email)->toBe('current@example.com')
        ->and($user->pending_email)->toBeNull()
        ->and($user->email_change_token_hash)->toBeNull()
        ->and($user->email_change_expires_at)->toBeNull();

    Notification::assertNothingSent();
});
