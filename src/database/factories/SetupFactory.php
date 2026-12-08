<?php

namespace Database\Factories;

use App\Enums\SurfaceConditionEnum;
use App\Models\GameVersion;
use App\Models\Location;
use App\Models\Setup;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Setup>
 */
class SetupFactory extends Factory
{
    protected $model = Setup::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'surface_condition' => fake()->randomElement(SurfaceConditionEnum::cases()),
            'needs_revision' => false,
            'location_id' => Location::factory(),
            'vehicle_id' => Vehicle::factory(),
            'config_id' => null,
            'user_id' => User::factory(),
            'game_version_id' => GameVersion::factory(),
            // Supply a blueprint explicitly when the test needs one.
            'blueprint_id' => null,
        ];
    }

    /** Create the separate configuration document with the setup's shared _id. */
    public function withConfiguration(): static
    {
        return $this->has(SetupConfigurationFactory::new(), 'configuration');
    }

    /** Mark the setup as needing revision. */
    public function needingRevision(): static
    {
        return $this->state(fn () => ['needs_revision' => true]);
    }
}
