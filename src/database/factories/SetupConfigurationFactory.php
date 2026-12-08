<?php

namespace Database\Factories;

use App\Models\SetupConfiguration;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SetupConfiguration>
 */
class SetupConfigurationFactory extends Factory
{
    protected $model = SetupConfiguration::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'tires' => [],
            'settings' => [],
        ];
    }
}
