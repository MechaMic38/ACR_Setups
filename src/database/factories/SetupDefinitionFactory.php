<?php

namespace Database\Factories;

use App\Models\SetupDefinition;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SetupDefinition>
 */
class SetupDefinitionFactory extends Factory
{
    protected $model = SetupDefinition::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'groups' => [],
            'settings' => [],
            'symmetrical_settings' => [],
        ];
    }
}
