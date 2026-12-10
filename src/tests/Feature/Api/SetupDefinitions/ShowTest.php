<?php

use App\Models\SetupDefinition;

it('returns a setup definition with all its data', function () {
    $definition = SetupDefinition::factory()->create([
        'groups' => [
            'Differentials' => [
                'Front' => ['Differentials.Front.DifferentialRatio'],
                'Rear' => ['Differentials.Rear.DifferentialRatio'],
            ],
        ],
        'settings' => [
            'Differentials.Front.DifferentialRatio' => [
                'type' => 'float',
                'name' => 'Differential Ratio',
            ],
        ],
        'symmetrical_settings' => [
            'Suspensions.SpringRate',
            'Suspensions.DamperBump',
        ],
    ]);

    $response = $this->getJson(
        route('api.setup-definitions.show', $definition)
    );

    $response
        ->assertOk()
        ->assertExactJson([
            'id' => $definition->id,
            'settings' => $definition->settings,
            'groups' => $definition->groups,
            'symmetricalSettings' => $definition->symmetrical_settings,
        ]);
});

it('returns 404 when the setup definition does not exist', function () {
    $this->getJson(route('api.setup-definitions.show', 'non-existent'))
        ->assertNotFound();
});
