<?php

namespace Database\Factories;

use App\Enums\SurfaceConditionEnum;
use App\Enums\SurfaceTypeEnum;
use App\Models\Tire;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Tire>
 */
class TireFactory extends Factory
{
    protected $model = Tire::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->words(2, true),
            'description' => fake()->sentence(),
            'type' => fake()->randomElement(SurfaceTypeEnum::cases()),
            'surface_conditions' => [fake()->randomElement(SurfaceConditionEnum::cases())],
        ];
    }
}
