<?php

namespace Database\Factories;

use App\Models\SetupBlueprint;
use App\Models\SetupPreset;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SetupPreset>
 */
class SetupPresetFactory extends Factory
{
    protected $model = SetupPreset::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'setup_blueprint_id' => SetupBlueprint::factory(),
            'presets' => [],
        ];
    }
}
