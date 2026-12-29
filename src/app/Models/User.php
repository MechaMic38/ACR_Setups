<?php

namespace App\Models;

use App\Enums\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use MongoDB\Laravel\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;

/**
 * Eloquent model for users.
 *
 * @property string $id The unique identifier for the user.
 * @property string $username The username of the user.
 * @property string $email The email address of the user.
 * @property string|null $google_id The ID of the google account.
 * @property string $role The role of the user (e.g., admin, user).
 * @property Carbon|null $email_verified_at
 * @property string $password The hashed password of the user.
 * @property Carbon|null $password_set_at The timestamp when the password was set by the user.
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at The timestamp when the user was created.
 * @property Carbon|null $updated_at The timestamp when the user was last updated.
 */
#[Fillable([
    'username',
    'email',
    'password',
    'google_id',
    'password_set_at',
    'email_verified_at',
])]
#[Hidden([
    'password',
    'two_factor_secret',
    'two_factor_recovery_codes',
    'remember_token',
    'pending_email',
    'email_change_token_hash',
    'email_change_expires_at',
    'account_deletion_token_hash',
    'account_deletion_email',
    'account_deletion_expires_at',
])]
class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * The default attributes for the model.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'role' => 'user',
        'is_protected' => false,
        'usage' => [
            'setups_count' => 0,
        ],
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password_set_at' => 'datetime',
            'email_change_expires_at' => 'datetime',
            'account_deletion_expires_at' => 'datetime',

            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',

            'role' => UserRole::class,
            'is_protected' => 'boolean',
        ];
    }

    /**
     * Determine if the user is an administrator.
     *
     * @return bool
     */
    public function isAdmin(): bool
    {
        return $this->role == UserRole::ADMIN;
    }

    /**
     * Determine if the user has a given role.
     *
     * @param UserRole|string $role
     * @return bool
     */
    public function hasRole($role): bool
    {
        return $this->role == $role;
    }

    /**
     * Determine if the user manually set a password.
     *
     * @return bool
     */
    public function hasPassword(): bool
    {
        return $this->password_set_at !== null;
    }

    /**
     * Determine if the user has a Google account linked.
     *
     * @return bool
     */
    public function hasGoogleConnected(): bool
    {
        return filled($this->google_id);
    }

    /**
     * Get the setups associated with the user.
     */
    public function setups(): HasMany
    {
        return $this->hasMany(Setup::class);
    }
}
