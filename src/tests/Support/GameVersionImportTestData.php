<?php

namespace Tests\Support;

use App\Models\GameVersion;
use App\Models\Location;
use App\Models\Setup;
use App\Models\Vehicle;
use RuntimeException;

final class GameVersionImportTestData
{
    public static function importDrop(string $dir, array $options = [])
    {
        return test()->artisan('game:import', ['path' => $dir] + $options);
    }

    public static function createSetup(
        string $vehicleId,
        ?array $configuration = null,
        array $attributes = [],
    ): Setup {
        $location = Location::findOrFail('Alsace');
        $vehicle = Vehicle::findOrFail($vehicleId);
        $gameVersion = GameVersion::where('is_current', true)->firstOrFail();

        return SetupTestData::createSetup(
            location: $location,
            vehicle: $vehicle,
            attributes: $attributes,
            gameVersion: $gameVersion,
            configuration: $configuration ?? self::configuration($vehicleId),
        );
    }

    public static function configuration(string $vehicleId): array
    {
        $path = base_path(
            "tests/Fixtures/SetupConfigurations/GameVersion/{$vehicleId}.json"
        );

        if (! is_file($path)) {
            throw new RuntimeException(
                "Missing setup configuration fixture for vehicle {$vehicleId}."
            );
        }

        return json_decode(
            file_get_contents($path),
            true,
            512,
            JSON_THROW_ON_ERROR,
        );
    }
}
