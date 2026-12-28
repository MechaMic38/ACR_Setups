<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;

class UserService extends Service
{
    public function __construct(
        private SetupService $setupService
    ) {}

    /**
     * Create a new user.
     *
     * @param array $data
     * @param UserRole|null $role
     * @return User
     */
    public function createUser(array $data, ?UserRole $role = null): User
    {
        $user = new User($data);

        if ($role !== null) {
            $user->role = $role;
        }

        $user->save();

        return $user;
    }

    /**
     * Update a user.
     *
     * @param User $user
     * @param array $data
     * @param UserRole|null $role
     * @return User
     */
    public function updateUser(User $user, array $data, ?UserRole $role = null): User
    {
        $user->fill($data);

        if ($role !== null) {
            $user->role = $role;
        }

        $user->save();

        return $user;
    }

    /**
     * Deletes a user and all their associated setups.
     *
     * @param User $user
     * @return void
     */
    public function deleteUser(User $user): void
    {
        if ($user->is_protected) {
            throw new AuthorizationException(
                'This user account cannot be deleted.'
            );
        }

        DB::transaction(function () use ($user) {
            $this->setupService->deleteSetupsForUser($user);

            $user->delete();
        });
    }
}
