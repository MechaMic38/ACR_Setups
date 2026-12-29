<?php

namespace App\Services;

use App\Models\User;
use App\Notifications\ConfirmAccountDeletion;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

class AccountDeletionService
{
    private const TOKEN_TTL_MINUTES = 30;

    /**
     * Send a one-time account-deletion confirmation link to the user's
     * currently verified email address. A new request invalidates any
     * previously issued link.
     */
    public function request(User $user): void
    {
        if ($user->hasPassword()) {
            throw ValidationException::withMessages([
                'account' => 'Use your current password to confirm account deletion.',
            ]);
        }

        if ($user->email_verified_at === null || ! filled($user->email)) {
            throw ValidationException::withMessages([
                'email' => 'Verify your email address before requesting account deletion.',
            ]);
        }

        $email = (string) $user->email;
        $token = bin2hex(random_bytes(32));

        $user->forceFill([
            'account_deletion_token_hash' => hash('sha256', $token),
            'account_deletion_email' => $email,
            'account_deletion_expires_at' => now()->addMinutes(self::TOKEN_TTL_MINUTES),
        ])->save();

        // The active, verified email is intentionally used. The email snapshot
        // stored on the user binds this token to the address that received it.
        Notification::route('mail', $email)
            ->notify(new ConfirmAccountDeletion($token));
    }

    /**
     * Determine whether the user has an unexpired deletion request that is
     * still bound to their current verified email and passwordless account.
     */
    public function hasActiveRequest(User $user): bool
    {
        return ! $user->hasPassword()
            && $user->email_verified_at !== null
            && filled($user->account_deletion_token_hash)
            && filled($user->account_deletion_email)
            && hash_equals((string) $user->account_deletion_email, (string) $user->email)
            && $user->account_deletion_expires_at !== null
            && $user->account_deletion_expires_at->isFuture();
    }

    /**
     * Find a user whose token is valid, unexpired, and still bound to their
     * current verified email address and passwordless account.
     */
    public function findPendingUser(string $token): ?User
    {
        if (! preg_match('/\A[a-f0-9]{64}\z/i', $token)) {
            return null;
        }

        $user = User::query()
            ->where('account_deletion_token_hash', hash('sha256', $token))
            ->first();

        if (! $user || ! $this->isEligibleForConfirmation($user)) {
            return null;
        }

        return $user;
    }

    /**
     * Atomically consume a valid token. The conditional update ensures that
     * only one concurrent confirmation can claim the token, and rechecks the
     * password, verification, email and expiration conditions at consumption.
     *
     * Returns the user to delete, or null when the token is invalid, expired,
     * already consumed, or no longer eligible.
     */
    public function consume(string $token): ?User
    {
        if (! preg_match('/\A[a-f0-9]{64}\z/i', $token)) {
            return null;
        }

        $tokenHash = hash('sha256', $token);
        $user = User::query()
            ->where('account_deletion_token_hash', $tokenHash)
            ->first();

        if (! $user || ! $this->isEligibleForConfirmation($user)) {
            return null;
        }

        $email = (string) $user->email;
        $consumed = User::query()
            ->whereKey($user->getKey())
            ->where('account_deletion_token_hash', $tokenHash)
            ->where('account_deletion_email', $email)
            ->where('email', $email)
            ->where('account_deletion_expires_at', '>', now())
            ->whereNull('password_set_at')
            ->whereNotNull('email_verified_at')
            ->update([
                'account_deletion_token_hash' => null,
                'account_deletion_email' => null,
                'account_deletion_expires_at' => null,
            ]);

        if (! $consumed) {
            return null;
        }

        return $user->fresh();
    }

    private function isEligibleForConfirmation(User $user): bool
    {
        return ! $user->hasPassword()
            && $user->email_verified_at !== null
            && filled($user->account_deletion_email)
            && hash_equals((string) $user->account_deletion_email, (string) $user->email)
            && $user->account_deletion_expires_at !== null
            && $user->account_deletion_expires_at->isFuture();
    }
}
