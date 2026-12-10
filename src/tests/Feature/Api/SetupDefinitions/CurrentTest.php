<?php

use App\Models\GameVersion;
use App\Models\SetupDefinition;

it('returns the setup definition associated with the current game version', function () {
    $definition = SetupDefinition::factory()->create([
        'groups' => ['Current version group'],
        'settings' => ['Current version setting'],
        'symmetrical_settings' => ['Current version symmetry'],
    ]);

    // Create an unrelated definition to ensure the correct one is selected.
    SetupDefinition::factory()->create([
        'groups' => ['Other version group'],
    ]);

    GameVersion::factory()->notCurrent()->create();

    GameVersion::factory()->current()->create([
        'setup_definition_id' => $definition->id,
    ]);

    $response = $this->getJson(
        route('api.setup-definitions.current')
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


it('returns 404 when no current game version exists', function () {
    GameVersion::factory()->notCurrent()->create();

    $this->getJson(route('api.setup-definitions.current'))
        ->assertNotFound();
});

