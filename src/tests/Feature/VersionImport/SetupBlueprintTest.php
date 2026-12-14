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

test('versions a changed blueprint and flags only the affected setups', function () {
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->write())->assertSuccessful();
    $setupA = GameVersionImportTestData::createSetup('VehicleA');
    $setupB = GameVersionImportTestData::createSetup('VehicleB');
    $oldBlueprintId = Vehicle::find('VehicleA')->setup_blueprint_id;

    GameVersionImportTestData::importDrop(
        GameDrop::make('1.1')
            ->setBlueprintRange(
                'VehicleA',
                'Wheels.FrontLeft.Camber',
                'max',
                -1.0,
            )->write()
    )->assertSuccessful();

    $vehicleA = Vehicle::find('VehicleA');
    $old = SetupBlueprint::find($oldBlueprintId);
    $new = SetupBlueprint::find($vehicleA->setup_blueprint_id);

    expect($vehicleA->setup_blueprint_id)->not->toBe($oldBlueprintId)
        ->and($old->valid_until)->toBe(1)
        ->and($new->valid_from)->toBe(2)
        ->and($new->valid_until)->toBeNull()
        ->and(SetupBlueprint::where('vehicle_id', 'VehicleA')->count())->toBe(2)
        ->and(SetupBlueprint::where('vehicle_id', 'VehicleB')->count())->toBe(1)
        ->and(SetupPreset::find($vehicleA->setup_presets_id)->setup_blueprint_id)->toBe($vehicleA->setup_blueprint_id)
        ->and($setupA->fresh()->needs_revision)->toBeTrue()
        ->and($setupB->fresh()->needs_revision)->toBeFalse();
});

test('does not treat reordered keys and options as a change', function () {
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->write())->assertSuccessful();
    $setup = GameVersionImportTestData::createSetup('VehicleA');

    GameVersionImportTestData::importDrop(GameDrop::make('1.1')->reorderBlueprint('VehicleA')->write())->assertSuccessful();

    expect(SetupBlueprint::where('vehicle_id', 'VehicleA')->count())->toBe(1)
        ->and($setup->fresh()->needs_revision)->toBeFalse();
});

test('backfills hash and valid_from on blueprints created by the old seeders', function () {
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->write())->assertSuccessful();
    SetupBlueprint::query()->update(['hash' => null, 'valid_from' => null]); // simulate seeded data
    $setup = GameVersionImportTestData::createSetup('VehicleA');

    GameVersionImportTestData::importDrop(GameDrop::make('1.1')->write())->assertSuccessful();

    $blueprint = SetupBlueprint::find(Vehicle::find('VehicleA')->setup_blueprint_id);
    expect(SetupBlueprint::count())->toBe(2)
        ->and($blueprint->hash)->toBeString()
        ->and($blueprint->valid_from)->toBe(1)
        ->and($setup->fresh()->needs_revision)->toBeFalse();
});

test('rejects a blueprint with a setting missing from the definition and writes nothing', function () {
    $drop = GameDrop::make();
    $drop->blueprints['VehicleA']['settings']['Unknown.Setting'] = ['type' => 'float', 'range' => ['min' => 0, 'max' => 1]];

    GameVersionImportTestData::importDrop($drop->write())
        ->expectsOutputToContain('Unknown.Setting')
        ->assertFailed();

    expect(GameVersion::count())->toBe(0)
        ->and(Vehicle::count())->toBe(0)
        ->and(SetupBlueprint::count())->toBe(0);
});
