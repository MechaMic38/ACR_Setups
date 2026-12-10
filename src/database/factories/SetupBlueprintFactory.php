<?php

namespace Database\Factories;

use App\Models\SetupBlueprint;
use App\Models\Vehicle;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SetupBlueprint>
 */
class SetupBlueprintFactory extends Factory
{
    protected $model = SetupBlueprint::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'settings' => [],
            'vehicle_id' => Vehicle::factory(),
            'valid_from' => fake()->randomDigit(),
            'valid_until' => null,
            'hash' => fake()->sha256(),
        ];
    }
}
