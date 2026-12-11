<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserService extends Service
{
    public function __construct(
        private SetupService $setupService
    ) {}

    /**
     * Create a new user.
     *
     * @param array $data
     * @return \App\Models\User
     */
    public function createUser(array $data): User
    {
        // Hash the password
        $data['password'] = Hash::make($data['password']);

        // Create a new user record
        $user = User::create($data);

        return $user;
    }

    /**
     * Update a user.
     *
     * @param \App\Models\User $user
     * @param array $data
     * @return \App\Models\User
     */
    public function updateUser(User $user, array $data): User
    {
        $user->update($data);

        return $user;
    }

    /**
     * Deletes a user and all their associated setups.
     *
     * @param User $user The user to delete.
     *
     * @return void
     */
    public function deleteUser(User $user): void
    {
        DB::transaction(function () use ($user) {
            // Delete all setups and their configurations.
            $this->setupService->deleteSetupsForUser($user);

            // Delete the user record.
            $user->delete();
        });
    }
}
