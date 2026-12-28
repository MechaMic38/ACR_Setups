<?php

namespace Tests\Support;

use App\Enums\SurfaceConditionEnum;
use App\Models\GameVersion;
use App\Models\Location;
use App\Models\Setup;
use App\Models\SetupBlueprint;
use App\Models\User;
use App\Models\Vehicle;

final class SetupTestData
{
    public static function createSetup(
        ?User $user = null,
        ?Location $location = null,
        ?Vehicle $vehicle = null,
        ?GameVersion $gameVersion = null,
        ?array $configuration = null,
        array $attributes = [],
    ): Setup {
        $user ??= User::factory()->create();
        $location ??= Location::factory()->create();
        $vehicle ??= Vehicle::factory()->create();

        // Retrieve or create the vehicle's blueprint.
        $blueprint = $vehicle->setupBlueprint()->first();

        if (! $blueprint) {
            $blueprint = SetupBlueprint::factory()->create([
                'vehicle_id' => $vehicle->id,
            ]);

            $vehicle->setupBlueprint()->associate($blueprint);
            $vehicle->save();
        }

        // Associate the setup with the current game version by default.
        $gameVersion ??= GameVersion::where('is_current', true)->first()
            ?? GameVersion::factory()->current()->create();

        $setup = Setup::factory()
            ->for($user)
            ->for($location)
            ->for($vehicle)
            ->for($blueprint, 'blueprint')
            ->withConfiguration()
            ->create(array_merge([
                'game_version_id' => $gameVersion->id,
            ], $attributes));

        // Update user setup count
        User::query()
            ->whereKey($user->getKey())
            ->increment('usage.setups_count');

        // Optionally replace the factory-generated configuration.
        if ($configuration !== null) {
            $setup->configuration()->firstOrFail()->update($configuration);
        }

        return $setup;
    }

    public static function createStoreContext(): array
    {
        $user = User::factory()->create();

        $location = Location::factory()->create([
            'tire_compound_ids' => ['TarmacSoft'],
        ]);

        $blueprintData = json_decode(
            file_get_contents(
                base_path('tests/Fixtures/setup_blueprint.json')
            ),
            true,
            flags: JSON_THROW_ON_ERROR
        );

        $blueprint = SetupBlueprint::factory()
            ->create([
                'settings' => $blueprintData['settings'],
            ]);

        $vehicle = Vehicle::factory()
            ->for($blueprint)
            ->create();

        $gameVersion = GameVersion::factory()
            ->current()
            ->create();

        return compact(
            'user',
            'location',
            'vehicle',
            'blueprint',
            'gameVersion'
        );
    }

    public static function validStorePayload(array $context): array
    {
        return [
            'title' => 'Setup Title',
            'description' => 'Setup Description',
            'surface_condition' => SurfaceConditionEnum::cases()[0]->value,
            'location_id' => $context['location']->id,
            'vehicle_id' => $context['vehicle']->id,
            'configuration' => self::validConfiguration(),
        ];
    }

    public static function validConfiguration(): array
    {
        return [
            'tires' => [
                'FrontLeft' => 'TarmacSoft',
                'FrontRight' => 'TarmacSoft',
                'RearLeft' => 'TarmacSoft',
                'RearRight' => 'TarmacSoft',
            ],

            'settings' => [
                'Other.Lights.AdditionalLights' => false,

                'Differentials.Rear.LSDPreload' => 80,
                'Differentials.Rear.LSDFrictionPlates' => 4,
                'Differentials.Rear.DifferentialRatio' => '43//9',
                'Differentials.Rear.LSDRamps' => '60 / 70',

                'Gearbox.GearboxMain.GearsSet' => '1',

                'Wheels.FrontLeft.TyrePressure' => 27,
                'Wheels.FrontRight.TyrePressure' => 27,
                'Wheels.RearLeft.TyrePressure' => 27,
                'Wheels.RearRight.TyrePressure' => 27,

                'Wheels.FrontLeft.Camber' => -0.5,
                'Wheels.FrontRight.Camber' => -0.5,
                'Wheels.FrontLeft.Toe' => 0.0005,
                'Wheels.FrontRight.Toe' => 0.0005,

                'Brakes.BrakesMain.HandbrakeForce' => 1,
                'Brakes.BrakesMain.ProportioningPreload' => 1.75,
                'Brakes.BrakesMain.ProportioningRatio' => 0.35,
                'Brakes.BrakesMain.MasterCylinder' => '20.64_20.64',

                'Other.Electronic.ABS' => 1,
                'Other.Electronic.TCS' => 1,

                'Wheels.Steering.FFBPlayerMultiplier' => 0.5,

                'Brakes.FrontLeft.Disc' => '250/140x22 P Type1',
                'Brakes.FrontRight.Disc' => '250/140x22 P Type1',
                'Brakes.RearLeft.Disc' => '267/185x9.5 P Type1',
                'Brakes.RearRight.Disc' => '267/185x9.5 P Type1',

                'Brakes.FrontLeft.Caliper' => '2x48 Type2',
                'Brakes.FrontRight.Caliper' => '2x48 Type2',
                'Brakes.RearLeft.Caliper' => '2x30 Type1',
                'Brakes.RearRight.Caliper' => '2x30 Type1',

                'Brakes.FrontLeft.PadCompound' => 'Medium',
                'Brakes.FrontRight.PadCompound' => 'Medium',
                'Brakes.RearLeft.PadCompound' => 'Medium',
                'Brakes.RearRight.PadCompound' => 'Medium',
            ],
        ];
    }
}
