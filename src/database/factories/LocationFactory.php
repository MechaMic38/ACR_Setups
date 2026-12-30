<?php

namespace Database\Factories;

use App\Enums\SurfaceTypeEnum;
use App\Models\Location;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Location>
 */
class LocationFactory extends Factory
{
    protected $model = Location::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->city(),
            'description' => fake()->sentence(),
            'country' => fake()->country(),
            'surface_type' => fake()->randomElement(SurfaceTypeEnum::cases()),
            'preset_surface_type' => fake()->randomElement(SurfaceTypeEnum::cases()),
            'tire_compound_ids' => [],
            'img_bg_path' => 'images/locations_bg/default.png',
            'img_banner_path' => 'images/locations_banner/default.png',
        ];
    }
}
