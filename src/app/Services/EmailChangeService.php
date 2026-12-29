<?php

namespace App\Services;

use App\Models\User;
use App\Notifications\EmailAddressChanged;
use App\Notifications\VerifyPendingEmailChange;
use Illuminate\Auth\Events\Verified;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class EmailChangeService
{
    private const TOKEN_TTL_MINUTES = 30;

    /**
     * Start or replace a pending email change and send its verification link.
     */
    public function request(User $user, string $email): void
    {
        $email = Str::lower(trim($email));

        // The currently active address is already verified (or has its own
        // standard verification flow). Submitting it must not cancel a
        // different pending request.
        if ($email === Str::lower($user->email)) {
            return;
        }

        $this->assertEmailAvailable($user, $email);

        $token = bin2hex(random_bytes(32));

        try {
            $user->forceFill([
                'pending_email' => $email,
                'email_change_token_hash' => hash('sha256', $token),
                'email_change_expires_at' => now()->addMinutes(self::TOKEN_TTL_MINUTES),
            ])->save();
        } catch (Throwable $exception) {
            // Another request may have reserved this address after the
            // availability check. The partial unique index resolves the race.
            if ($this->isDuplicateKeyError($exception)) {
                throw ValidationException::withMessages([
                    'email' => 'This email address is already associated with another pending change.',
                ]);
            }

            throw $exception;
        }

        // On-demand routing is important: the User's normal email attribute
        // deliberately remains the old, verified address until confirmation.
        Notification::route('mail', $email)
            ->notify(new VerifyPendingEmailChange($token));
    }

    /**
     * Send a fresh link for the user's existing pending email address.
     */
    public function resend(User $user): void
    {
        if (! filled($user->pending_email)) {
            throw ValidationException::withMessages([
                'email' => 'There is no pending email change to verify.',
            ]);
        }

        $this->request($user, $user->pending_email);
    }

    /**
     * Cancel a pending email change and invalidate its token.
     */
    public function cancel(User $user): void
    {
        $user->forceFill([
            'pending_email' => null,
            'email_change_token_hash' => null,
            'email_change_expires_at' => null,
        ])->save();
    }

    /**
     * Find a user with a valid, unexpired email-change token.
     */
    public function findPendingUser(string $token): ?User
    {
        if (! preg_match('/\A[a-f0-9]{64}\z/i', $token)) {
            return null;
        }

        $user = User::query()
            ->where('email_change_token_hash', hash('sha256', $token))
            ->first();

        if (
            ! $user ||
            ! filled($user->pending_email) ||
            ! $user->email_change_expires_at ||
            ! $user->email_change_expires_at->isFuture()
        ) {
            return null;
        }

        return $user;
    }

    /**
     * Complete the email change. Returns null for invalid, expired or reused
     * tokens; otherwise returns the updated user.
     */
    public function confirm(string $token): ?User
    {
        $user = $this->findPendingUser($token);

        if (! $user) {
            return null;
        }

        $newEmail = Str::lower($user->pending_email);
        $oldEmail = $user->email;

        try {
            $this->assertEmailAvailable($user, $newEmail);
        } catch (ValidationException $exception) {
            $this->cancel($user);
            throw $exception;
        }

        try {
            $user->forceFill([
                'email' => $newEmail,
                // Possession of the one-time link proves control of this
                // address, so it is verified at the moment it becomes active.
                'email_verified_at' => now(),
                'pending_email' => null,
                'email_change_token_hash' => null,
                'email_change_expires_at' => null,
            ])->save();
        } catch (Throwable $exception) {
            // The email may have been claimed after the availability check.
            // MongoDB's unique email index remains the final safeguard.
            if ($this->isDuplicateKeyError($exception)) {
                // Restore the persisted pending state before clearing it; the
                // failed save left the in-memory model dirty with the new email.
                $user->refresh();
                $this->cancel($user);

                throw ValidationException::withMessages([
                    'email' => 'This email address is no longer available. Please request a different one.',
                ]);
            }

            throw $exception;
        }

        event(new Verified($user));

        // A failure to send this informational message must not undo a
        // successfully verified email change.
        try {
            Notification::route('mail', $oldEmail)
                ->notify(new EmailAddressChanged($newEmail));
        } catch (Throwable $exception) {
            report($exception);
        }

        return $user;
    }

    private function assertEmailAvailable(User $user, string $email): void
    {
        // Expired requests must not reserve an address forever. Clear any
        // stale reservation for this candidate before checking/creating the
        // unique pending_email index entry.
        $this->clearExpiredPendingRequestsForEmail($email);

        $anotherAccountHasEmail = User::query()
            ->where('email', $email)
            ->where('_id', '!=', $user->getKey())
            ->exists();

        $anotherAccountHasPendingEmail = User::query()
            ->where('pending_email', $email)
            ->where('_id', '!=', $user->getKey())
            ->exists();

        if ($anotherAccountHasEmail || $anotherAccountHasPendingEmail) {
            throw ValidationException::withMessages([
                'email' => 'This email address is already associated with another account or pending email change.',
            ]);
        }
    }

    private function clearExpiredPendingRequestsForEmail(string $email): void
    {
        $expiredUsers = User::query()
            ->where('pending_email', $email)
            ->where(function ($query) {
                $query->where('email_change_expires_at', '<=', now())
                    ->orWhereNull('email_change_expires_at');
            })
            ->get();

        foreach ($expiredUsers as $expiredUser) {
            $expiredUser->forceFill([
                'pending_email' => null,
                'email_change_token_hash' => null,
                'email_change_expires_at' => null,
            ])->save();
        }
    }

    private function isDuplicateKeyError(Throwable $exception): bool
    {
        return (int) $exception->getCode() === 11000
            || str_contains($exception->getMessage(), 'E11000');
    }
}
