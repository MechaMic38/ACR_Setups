<?php

namespace App\Services;

use App\Models\GameVersion;
use App\Models\Setup;
use App\Models\SetupBlueprint;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Support\Facades\DB;

class SetupService extends Service
{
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
        // TODO

        // Get current game version
        $gameVersion = $this->getCurrentGameVersion();
        $data['game_version_id'] = $gameVersion->id;

        // Get the setup blueprint associated with the vehicle
        $blueprint = $data['vehicle_id'] ? $this->getSetupBlueprint($data['vehicle_id']) : null;
        $data['blueprint_id'] = $blueprint ? $blueprint->id : null;

        return DB::transaction(function () use ($data, $configuration, $user) {
            // Create a new setup record
            $setup = $user->setups()->create($data);

            // Create a new setup configuration record
            $setup->configuration()->create($configuration);

            return $setup;
        });
    }

    /**
     * Updates an existing setup and its associated configuration.
     *
     * @param \App\Models\Setup $setup The setup instance to be updated.
     * @param array $data The new data for the setup.
     * @param array $configuration The new configuration data for the setup.
     *
     * @return \App\Models\Setup The updated setup instance.
     */
    public function updateSetup(
        Setup $setup,
        array $data,
        array $configuration
    ): Setup
    {
        // TODO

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
            // Delete the setup configuration record
            $setup->configuration()->delete();

            // Delete the setup record
            $setup->delete();
        });
    }

    private function getCurrentGameVersion(): GameVersion
    {
        $gameVersion = GameVersion::where('is_current', true)->firstOrFail();
        return $gameVersion;
    }

    private function getSetupBlueprint(string $vehicleId): SetupBlueprint
    {
        // Load vehicle
        $vehicle = Vehicle::findOrFail($vehicleId);
        return $vehicle->setupBlueprint;
    }
}
