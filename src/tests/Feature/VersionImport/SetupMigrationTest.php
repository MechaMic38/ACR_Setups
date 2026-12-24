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

test('reuses unchanged blueprints and presets, and leaves setups valid', function () {
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->write())->assertSuccessful();
    $setup = GameVersionImportTestData::createSetup('VehicleA');
    $blueprintId = Vehicle::find('VehicleA')->setup_blueprint_id;
    $presetId = Vehicle::find('VehicleA')->setup_presets_id;

    GameVersionImportTestData::importDrop(GameDrop::make('1.1')->write())->assertSuccessful();

    expect(SetupBlueprint::count())->toBe(2)
        ->and(SetupPreset::count())->toBe(2)
        ->and(Vehicle::find('VehicleA')->setup_blueprint_id)->toBe($blueprintId)
        ->and(Vehicle::find('VehicleA')->setup_presets_id)->toBe($presetId)
        ->and($setup->fresh()->needs_revision)->toBeFalse()
        ->and(GameVersion::count())->toBe(2)
        ->and(GameVersion::where('is_current', true)->sole()->number)->toBe(2);
});

test('automatically migrates compatible setups when a blueprint changes', function () {
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    $setupA = GameVersionImportTestData::createSetup('VehicleA');
    $setupB = GameVersionImportTestData::createSetup('VehicleB');

    $oldVersionId = $setupA->game_version_id;
    $oldBlueprintId = $setupA->blueprint_id;

    GameVersionImportTestData::importDrop(
        GameDrop::make('1.1')
            ->setBlueprintRange(
                'VehicleA',
                'Wheels.FrontLeft.Camber',
                'max',
                -0.5,
            )->write()
    )->assertSuccessful();

    $vehicleA = Vehicle::find('VehicleA');
    $newVersion = GameVersion::where('is_current', true)->sole();

    expect($setupA->fresh()->needs_revision)->toBeFalse()
        ->and($setupA->fresh()->blueprint_id)->toBe($vehicleA->setup_blueprint_id)
        ->and($setupA->fresh()->game_version_id)->toBe($newVersion->id)
        ->and($setupA->fresh()->blueprint_id)->not->toBe($oldBlueprintId)
        ->and($setupA->fresh()->game_version_id)->not->toBe($oldVersionId)
        ->and($setupB->fresh()->needs_revision)->toBeFalse()
        ->and($setupB->fresh()->game_version_id)->toBe($oldVersionId);
});

test('flags incompatible setups and preserves their old references', function () {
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
            )->write()
    )->assertSuccessful();

    $setup->refresh();

    expect($setup->needs_revision)->toBeTrue()
        ->and($setup->blueprint_id)->toBe($oldBlueprintId)
        ->and($setup->game_version_id)->toBe($oldVersionId);
});

test('automatically migrates setups already requiring revision', function () {
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    $setup = GameVersionImportTestData::createSetup('VehicleA');
    $setup->update(['needs_revision' => true]);

    GameVersionImportTestData::importDrop(
        GameDrop::make('1.1')
            ->setBlueprintRange(
                'VehicleA',
                'Wheels.FrontLeft.Camber',
                'max',
                -0.5,
            )->write()
    )->assertSuccessful();

    $setup->refresh();

    expect($setup->needs_revision)->toBeFalse()
        ->and($setup->blueprint_id)->toBe(
            Vehicle::find('VehicleA')->setup_blueprint_id
        )
        ->and($setup->game_version_id)->toBe(
            GameVersion::where('is_current', true)->sole()->id
        );
});

test('assesses setups created in older versions when their blueprint changes', function () {
    // Version 1.4
    GameVersionImportTestData::importDrop(
        GameDrop::make('1.4')->write()
    )->assertSuccessful();

    $setup = GameVersionImportTestData::createSetup('VehicleA');

    $originalVersionId = $setup->game_version_id;
    $originalBlueprintId = $setup->blueprint_id;

    // Version 1.5: blueprint remains unchanged.
    GameVersionImportTestData::importDrop(
        GameDrop::make('1.5')->write()
    )->assertSuccessful();

    $setup->refresh();

    expect($setup->game_version_id)->toBe($originalVersionId)
        ->and($setup->blueprint_id)->toBe($originalBlueprintId)
        ->and($setup->needs_revision)->toBeFalse();

    // Version 1.6: blueprint changes, but the existing configuration remains compatible.
    GameVersionImportTestData::importDrop(
        GameDrop::make('1.6')
            ->setBlueprintRange(
                'VehicleA',
                'Wheels.FrontLeft.Camber',
                'max',
                -0.5,
            )
            ->write()
    )->assertSuccessful();

    $setup->refresh();

    $newVersion = GameVersion::where('is_current', true)->sole();
    $newBlueprintId = Vehicle::find('VehicleA')->setup_blueprint_id;

    expect($setup->needs_revision)->toBeFalse()
        ->and($setup->blueprint_id)->toBe($newBlueprintId)
        ->and($setup->blueprint_id)->not->toBe($originalBlueprintId)
        ->and($setup->game_version_id)->toBe($newVersion->id);
});
