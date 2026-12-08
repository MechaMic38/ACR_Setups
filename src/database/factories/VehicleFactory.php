<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Manufacturer;
use App\Models\Vehicle;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Vehicle>
 */
class VehicleFactory extends Factory
{
    protected $model = Vehicle::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->words(3, true),
            'category_id' => Category::factory(),
            'manufacturer_id' => Manufacturer::factory(),
            // Relationship references can be supplied explicitly in tests.
            'setup_blueprint_id' => null,
            'setup_presets_id' => null,
            'img_path' => 'images/vehicles/default.png',
        ];
    }
}
