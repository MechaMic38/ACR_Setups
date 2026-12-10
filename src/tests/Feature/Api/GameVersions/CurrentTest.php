<?php

use App\Models\GameVersion;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;

beforeEach(function () {
    Cache::forget('current_game_version');
});

afterEach(function () {
    Cache::forget('current_game_version');
});

it('allows guests to retrieve the current game version', function () {
    GameVersion::factory()->notCurrent()->create([
        'number' => 1,
        'name' => '0.1.0',
    ]);

    GameVersion::factory()->notCurrent()->create([
        'number' => 2,
        'name' => '0.2.0',
    ]);

    $current = GameVersion::factory()->current()->create([
        'number' => 3,
        'name' => '0.3.0',
        'released_at' => '2026-12-01 14:30:00',
    ]);

    $this->getJson(route('api.game-versions.current'))
        ->assertOk()
        ->assertExactJson([
            'id' => $current->id,
            'number' => 3,
            'name' => '0.3.0',
            'releasedAt' => Carbon::parse(
                $current->released_at
            )->toDateTimeLocalString(),
            'setupDefinitionId' => $current->setup_definition_id,
            'isCurrent' => true,
        ]);
});

it('returns 404 when no current game version exists', function () {
    GameVersion::factory()
        ->notCurrent()
        ->count(2)
        ->create();

    $this->getJson(route('api.game-versions.current'))
        ->assertNotFound();
});
