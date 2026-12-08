<?php

namespace Database\Factories;

use App\Models\GameVersion;
use App\Models\SetupDefinition;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GameVersion>
 */
class GameVersionFactory extends Factory
{
    protected $model = GameVersion::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'number' => fake()->numberBetween(),
            'name' => fake()->numerify('#.#.#'),
            'released_at' => fake()->date(),
            'setup_definition_id' => SetupDefinition::factory(),
            'is_current' => false,
        ];
    }

    public function current(): static
    {
        return $this->state(fn () => ['is_current' => true]);
    }

    public function notCurrent(): static
    {
        return $this->state(fn () => ['is_current' => false]);
    }
}
