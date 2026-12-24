<?php

use App\Models\GameVersion;
use App\Models\SetupBlueprint;
use App\Models\SetupPreset;
use App\Models\Vehicle;
use Illuminate\Support\Facades\Storage;
use Tests\Support\GameDrop;
use Tests\Support\GameVersionImportTestData;

beforeEach(function () {
    Storage::fake('public');
});

afterEach(fn () => GameDrop::cleanUp());

test('writes nothing on --dry-run', function () {
    GameVersionImportTestData::importDrop(GameDrop::make()->withImages()->write(), ['--dry-run' => true])->assertSuccessful();

    expect(GameVersion::count())->toBe(0)
        ->and(Vehicle::count())->toBe(0)
        ->and(SetupBlueprint::count())->toBe(0)
        ->and(SetupPreset::count())->toBe(0)
        ->and(Storage::disk('public')->allFiles())->toBeEmpty();
});

test('does not persist automatic setup migrations during a dry run', function () {
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    $setup = GameVersionImportTestData::createSetup('VehicleA');

    $oldVersionId = $setup->game_version_id;
    $oldBlueprintId = $setup->blueprint_id;

    GameVersionImportTestData::importDrop(
        GameDrop::make('1.1')
            ->setBlueprintRange(
                'VehicleA',
                'Wheels.FrontLeft.Camber',
                'max',
                -1.0,
            )->write(),
        ['--dry-run' => true],
    )->assertSuccessful();

    $setup->refresh();

    expect($setup->needs_revision)->toBeFalse()
        ->and($setup->blueprint_id)->toBe($oldBlueprintId)
        ->and($setup->game_version_id)->toBe($oldVersionId)
        ->and(GameVersion::count())->toBe(1);
});

test('dry run calculates blueprint changes without flagging existing setups', function () {
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    $setup = GameVersionImportTestData::createSetup('VehicleA');

    GameVersionImportTestData::importDrop(
        GameDrop::make('1.1')
            ->setBlueprintRange(
                'VehicleA',
                'Wheels.FrontLeft.Camber',
                'max',
                -0.5,
            )->write(),
        ['--dry-run' => true],
    )->assertSuccessful();

    expect($setup->fresh()->needs_revision)->toBeFalse()
        ->and(GameVersion::count())->toBe(1)
        ->and(SetupBlueprint::where('vehicle_id', 'VehicleA')->count())->toBe(1);
});
