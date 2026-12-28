<?php

namespace App\Services;

use App\Exceptions\SetupLimitReachedException;
use App\Models\Setup;
use App\Models\SetupBlueprint;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Support\Facades\DB;
use LogicException;

class SetupService extends Service
{
    public function __construct(
        private GameVersionService $gameVersionService
    ) {}

    /**
     * Creates a new setup, including a setup configuration, associated with the given user.
     *
     * @param array $data The data for the setup.
     * @param array $configuration The configuration data for the setup.
     * @param \App\Models\User $user The user associated with the setup.
     *
     * @return \App\Models\Setup The newly created setup instance.
     */
    public function createSetup(
        array $data,
        array $configuration,
        User $user
    ): Setup
    {
        // Get current game version
        $gameVersion = $this->gameVersionService->getCurrent();
        $data['game_version_id'] = $gameVersion->id;

        // Get the setup blueprint associated with the vehicle
        $blueprint = $data['vehicle_id'] ? $this->getSetupBlueprint($data['vehicle_id']) : null;
        $data['blueprint_id'] = $blueprint ? $blueprint->id : null;

        return DB::transaction(function () use ($data, $configuration, $user) {
            // Reserve a setup slot
            $this->reserveSetupSlot($user);

            // Create a new setup record
            $setup = $user->setups()->create($data);

            // Create a new setup configuration record
            $setup->configuration()->create($configuration);

            return $setup;
        });
    }

    /**
     * Updates an existing setup data.
     *
     * @param \App\Models\Setup $setup The setup instance to be updated.
     * @param array $data The new data for the setup.
     *
     * @return \App\Models\Setup The updated setup instance.
     */
    public function updateSetup(
        Setup $setup,
        array $data,
    ): Setup
    {
        // Update the setup record
        $setup->update($data);

        return $setup;
    }

    /**
     * Updates the configuration associated with a setup.
     *
     * @param \App\Models\Setup $setup The setup instance to be updated.
     * @param array $configuration The new configuration data for the setup.
     *
     * @return \App\Models\Setup The updated setup instance.
     */
    public function updateConfiguration(
        Setup $setup,
        array $configuration
    ): Setup
    {
        // Update the setup configuration record
        $setup->configuration->update($configuration);

        return $setup;
    }

    /**
     * Revises an existing setup and its associated configuration.
     *
     * The revision operation also updated the setup to the latest game version and
     * its associated blueprint to the current vehicle blueprint.
     *
     * @param \App\Models\Setup $setup The setup instance to be updated.
     * @param array $data The new data for the setup.
     * @param array $configuration The new configuration data for the setup.
     *
     * @return \App\Models\Setup The updated setup instance.
     */
    public function reviseSetup(
        Setup $setup,
        array $data,
        array $configuration
    ): Setup
    {
        // Get current game version
        $gameVersion = $this->gameVersionService->getCurrent();
        $data['game_version_id'] = $gameVersion->id;

        // Get the setup blueprint associated with the vehicle
        $vehicle = $setup->vehicle;
        $blueprint = $vehicle->setupBlueprint;
        $data['blueprint_id'] = $blueprint ? $blueprint->id : null;

        // Set needing revision to false
        $data['needs_revision'] = false;

        return DB::transaction(function () use ($setup, $data, $configuration) {
            // Update the setup record
            $setup->update($data);

            // Update the setup configuration record
            $setup->configuration->update($configuration);

            return $setup;
        });
    }

    /**
     * Deletes a setup and its associated configuration.
     *
     * @param \App\Models\Setup $setup The setup instance to be deleted.
     *
     * @return void
     */
    public function deleteSetup(Setup $setup): void
    {
        DB::transaction(function () use ($setup) {
            // Get the setup owner
            $user = User::query()->findOrFail($setup->user_id);

            // Delete setup records
            $this->deleteSetupRecords($setup);

            // Release the setup slot
            $this->releaseSetupSlots($user);
        });
    }

    /**
     * Deletes all setups and their associated configurations belonging to a user.
     *
     * This method does not start its own transaction. The caller is responsible
     * for wrapping the operation in a database transaction.
     *
     * @param User $user The user whose setups should be deleted.
     *
     * @return void
     */
    public function deleteSetupsForUser(User $user): void
    {
        $setups = $user->setups()->get();

        foreach ($setups as $setup) {
            $this->deleteSetupRecords($setup);
        }

        // Release all setup slots
        $this->releaseSetupSlots($user, $setups->count());
    }

    /**
     * Deletes a setup and its associated configuration without starting a transaction.
     *
     * @param Setup $setup The setup instance to be deleted.
     *
     * @return void
     */
    private function deleteSetupRecords(Setup $setup): void
    {
        $setup->configuration()->delete();
        $setup->delete();
    }

    private function getSetupBlueprint(string $vehicleId): SetupBlueprint
    {
        // Load vehicle
        $vehicle = Vehicle::findOrFail($vehicleId);
        return $vehicle->setupBlueprint;
    }

    private function reserveSetupSlot(User $user): void
    {
        $limit = config('setups.limits.default');

        $updated = User::query()
            ->whereKey($user->getKey())
            ->where('usage.setups_count', '<', $limit)
            ->increment('usage.setups_count');

        if ($updated !== 1) {
            throw new SetupLimitReachedException();
        }
    }

    private function releaseSetupSlots(User $user, int $amount = 1): void
    {
        if ($amount === 0) {
            return;
        }

        $updated = User::query()
            ->whereKey($user->getKey())
            ->where('usage.setups_count', '>=', $amount)
            ->decrement('usage.setups_count', $amount);

        if ($updated !== 1) {
            throw new LogicException(
                "Unable to release {$amount} setup slots for user {$user->getKey()}."
            );
        }
    }
}
