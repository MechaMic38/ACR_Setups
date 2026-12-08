<?php

use App\Models\GameVersion;
use App\Services\GameVersionService;
use Illuminate\Database\Eloquent\ModelNotFoundException;

it('retrieves the current game version', function () {
    GameVersion::factory()->create();

    $current = GameVersion::factory()
        ->current()
        ->create();

    $version = app(GameVersionService::class)->getCurrent();

    expect($version->is($current))->toBeTrue();
});

it('throws an exception when no current game version exists', function () {
    GameVersion::factory()->notCurrent()->create();

    expect(fn () => app(GameVersionService::class)->getCurrent())
        ->toThrow(ModelNotFoundException::class);
});
