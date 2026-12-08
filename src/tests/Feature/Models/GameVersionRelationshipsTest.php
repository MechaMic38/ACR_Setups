<?php

use App\Models\GameVersion;
use App\Models\SetupDefinition;

it('has a reference to a setup definition', function () {
    $definition = SetupDefinition::factory()->create();

    $gameVersion = GameVersion::factory()
        ->for($definition)
        ->create();

    expect($gameVersion->setupDefinition->is($definition))->toBeTrue();
});
