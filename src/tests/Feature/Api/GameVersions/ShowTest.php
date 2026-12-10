<?php

use App\Models\GameVersion;
use Carbon\Carbon;

it('allows guests to retrieve an individual game version', function () {
    $version = GameVersion::factory()->notCurrent()->create([
        'number' => 5,
        'name' => '0.5.0',
        'released_at' => '2026-10-15 09:45:00',
    ]);

    $this->getJson(route('api.game-versions.show', $version))
        ->assertOk()
        ->assertExactJson([
            'id' => $version->id,
            'number' => 5,
            'name' => '0.5.0',
            'releasedAt' => Carbon::parse(
                $version->released_at
            )->toDateTimeLocalString(),
            'setupDefinitionId' => $version->setup_definition_id,
            'isCurrent' => false,
        ]);
});

it('returns 404 when the requested game version does not exist', function () {
    $this->getJson(
        route('api.game-versions.show', '000000000000000000000000')
    )->assertNotFound();
});
