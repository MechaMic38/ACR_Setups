<?php

use App\Models\Category;
use App\Models\GameVersion;
use App\Models\Location;
use App\Models\Manufacturer;
use App\Models\Setup;
use App\Models\SetupBlueprint;
use App\Models\SetupDefinition;
use App\Models\SetupPreset;
use App\Models\Tire;
use App\Models\Vehicle;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Tests\Support\GameDrop;
use Tests\Support\SetupTestData;

beforeEach(function () {
    Storage::fake('public');
});

afterEach(fn () => GameDrop::cleanUp());

function importDrop(string $dir, array $options = [])
{
    return test()->artisan('game:import', ['path' => $dir] + $options);
}

function makeImportedSetup(
    string $vehicleId,
    array $configuration,
): Setup {
    return SetupTestData::createSetup(
        location: Location::findOrFail('Alsace'),
        vehicle: Vehicle::findOrFail($vehicleId),
        gameVersion: GameVersion::where('is_current', true)->firstOrFail(),
        configuration: $configuration,
    );
}

function importedSetupConfiguration(
    string $vehicleId,
): array {
    $file = base_path('tests/Fixtures/SetupConfigurations/GameVersion/' . $vehicleId . '.json');

    return json_decode(
        File::get($file),
        associative: true,
        flags: JSON_THROW_ON_ERROR
    );
}

/*
|--------------------------------------------------------------------------
| First game version import
|--------------------------------------------------------------------------
*/

test('imports a first version and keeps the in-game ids', function () {
    importDrop(GameDrop::make('1.0')->withImages()->write())->assertSuccessful();

    expect(Vehicle::count())->toBe(2)
        ->and(Manufacturer::find('MakerX'))->not->toBeNull()
        ->and(Category::find('CatY'))->not->toBeNull()
        ->and(Tire::find('TarmacSoft'))->not->toBeNull()
        ->and(Location::find('Alsace'))->not->toBeNull();

    $vehicle = Vehicle::find('VehicleA');
    expect($vehicle->category_id)->toBe('CatY')
        ->and($vehicle->manufacturer_id)->toBe('MakerX');

    $blueprint = SetupBlueprint::find($vehicle->setup_blueprint_id);
    expect($blueprint->vehicle_id)->toBe('VehicleA')
        ->and($blueprint->valid_from)->toBe(1)
        ->and($blueprint->valid_until)->toBeNull()
        ->and($blueprint->hash)->toBeString();

    $preset = SetupPreset::find($vehicle->setup_presets_id);
    expect($preset->vehicle_id)->toBe('VehicleA')
        ->and($preset->setup_blueprint_id)->toBe($vehicle->setup_blueprint_id);

    $version = GameVersion::where('is_current', true)->sole();
    expect($version->number)->toBe(1)
        ->and($version->name)->toBe('1.0')
        ->and(SetupDefinition::find($version->setup_definition_id))->not->toBeNull();
});

test('refuses to import the same version twice', function () {
    importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    importDrop(GameDrop::make('1.0')->write())->assertFailed();

    expect(GameVersion::count())->toBe(1)->and(SetupBlueprint::count())->toBe(2);
});

test('stores images under the model storage paths and saves those paths', function () {
    importDrop(GameDrop::make()->withImages()->write())->assertSuccessful();

    $path = Vehicle::STORAGE_IMG_PATH . '/VehicleA.png';
    Storage::disk('public')->assertExists($path);
    expect(Vehicle::find('VehicleA')->img_path)->toBe($path)
        ->and(Location::find('Alsace')->img_banner_path)->toBe(Location::STORAGE_IMG_BANNER_PATH . '/Alsace.png')
        ->and(Location::find('Alsace')->img_bg_path)->toBe(Location::STORAGE_IMG_BG_PATH . '/Alsace.png');
});

test('invalidates game version caches after a successful import', function () {
    Cache::shouldReceive('forget')
        ->once()
        ->with('current_game_version');

    Cache::shouldReceive('forget')
        ->once()
        ->with('current_blueprint_ids');

    importDrop(GameDrop::make()->write())->assertSuccessful();
});

/*
|--------------------------------------------------------------------------
| Dry-Run
|--------------------------------------------------------------------------
*/

test('writes nothing on --dry-run', function () {
    importDrop(GameDrop::make()->withImages()->write(), ['--dry-run' => true])->assertSuccessful();

    expect(GameVersion::count())->toBe(0)
        ->and(Vehicle::count())->toBe(0)
        ->and(SetupBlueprint::count())->toBe(0)
        ->and(SetupPreset::count())->toBe(0)
        ->and(Storage::disk('public')->allFiles())->toBeEmpty();
});

test('does not persist automatic setup migrations during a dry run', function () {
    importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    $setup = makeImportedSetup('VehicleA', importedSetupConfiguration('VehicleA'));

    $oldVersionId = $setup->game_version_id;
    $oldBlueprintId = $setup->blueprint_id;

    importDrop(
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
    importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    $setup = makeImportedSetup('VehicleA', importedSetupConfiguration('VehicleA'));

    importDrop(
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

/*
|--------------------------------------------------------------------------
| Setup Blueprints
|--------------------------------------------------------------------------
*/

test('versions a changed blueprint and flags only the affected setups', function () {
    importDrop(GameDrop::make('1.0')->write())->assertSuccessful();
    $setupA = makeImportedSetup('VehicleA', importedSetupConfiguration('VehicleA'));
    $setupB = makeImportedSetup('VehicleB', importedSetupConfiguration('VehicleB'));
    $oldBlueprintId = Vehicle::find('VehicleA')->setup_blueprint_id;

    importDrop(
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
    importDrop(GameDrop::make('1.0')->write())->assertSuccessful();
    $setup = makeImportedSetup('VehicleA', importedSetupConfiguration('VehicleA'));

    importDrop(GameDrop::make('1.1')->reorderBlueprint('VehicleA')->write())->assertSuccessful();

    expect(SetupBlueprint::where('vehicle_id', 'VehicleA')->count())->toBe(1)
        ->and($setup->fresh()->needs_revision)->toBeFalse();
});

test('backfills hash and valid_from on blueprints created by the old seeders', function () {
    importDrop(GameDrop::make('1.0')->write())->assertSuccessful();
    SetupBlueprint::query()->update(['hash' => null, 'valid_from' => null]); // simulate seeded data
    $setup = makeImportedSetup('VehicleA', importedSetupConfiguration('VehicleA'));

    importDrop(GameDrop::make('1.1')->write())->assertSuccessful();

    $blueprint = SetupBlueprint::find(Vehicle::find('VehicleA')->setup_blueprint_id);
    expect(SetupBlueprint::count())->toBe(2)
        ->and($blueprint->hash)->toBeString()
        ->and($blueprint->valid_from)->toBe(1)
        ->and($setup->fresh()->needs_revision)->toBeFalse();
});

test('rejects a blueprint with a setting missing from the definition and writes nothing', function () {
    $drop = GameDrop::make();
    $drop->blueprints['VehicleA']['settings']['Unknown.Setting'] = ['type' => 'float', 'range' => ['min' => 0, 'max' => 1]];

    importDrop($drop->write())
        ->expectsOutputToContain('Unknown.Setting')
        ->assertFailed();

    expect(GameVersion::count())->toBe(0)
        ->and(Vehicle::count())->toBe(0)
        ->and(SetupBlueprint::count())->toBe(0);
});

/*
|--------------------------------------------------------------------------
| Setup Migrations
|--------------------------------------------------------------------------
*/

test('reuses unchanged blueprints and presets, and leaves setups valid', function () {
    importDrop(GameDrop::make('1.0')->write())->assertSuccessful();
    $setup = makeImportedSetup('VehicleA', importedSetupConfiguration('VehicleA'));
    $blueprintId = Vehicle::find('VehicleA')->setup_blueprint_id;
    $presetId = Vehicle::find('VehicleA')->setup_presets_id;

    importDrop(GameDrop::make('1.1')->write())->assertSuccessful();

    expect(SetupBlueprint::count())->toBe(2)
        ->and(SetupPreset::count())->toBe(2)
        ->and(Vehicle::find('VehicleA')->setup_blueprint_id)->toBe($blueprintId)
        ->and(Vehicle::find('VehicleA')->setup_presets_id)->toBe($presetId)
        ->and($setup->fresh()->needs_revision)->toBeFalse()
        ->and(GameVersion::count())->toBe(2)
        ->and(GameVersion::where('is_current', true)->sole()->number)->toBe(2);
});

test('automatically migrates compatible setups when a blueprint changes', function () {
    importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    $setupA = makeImportedSetup('VehicleA', importedSetupConfiguration('VehicleA'));
    $setupB = makeImportedSetup('VehicleB', importedSetupConfiguration('VehicleB'));

    $oldVersionId = $setupA->game_version_id;
    $oldBlueprintId = $setupA->blueprint_id;

    importDrop(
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
    importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    $setup = makeImportedSetup('VehicleA', importedSetupConfiguration('VehicleA'));

    $oldVersionId = $setup->game_version_id;
    $oldBlueprintId = $setup->blueprint_id;

    importDrop(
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
    importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    $setup = makeImportedSetup('VehicleA', importedSetupConfiguration('VehicleA'));
    $setup->update(['needs_revision' => true]);

    importDrop(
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

test('keeps the existing image when a later drop does not contain test', function () {
    importDrop(GameDrop::make('1.0')->withImages()->write())->assertSuccessful();
    $path = Vehicle::find('VehicleA')->img_path;

    importDrop(GameDrop::make('1.1')->write())->assertSuccessful(); // no image files this time

    expect(Vehicle::find('VehicleA')->img_path)->toBe($path);
});

test('rejects a vehicle that points to an unknown manufacturer', function () {
    $drop = GameDrop::make();
    $drop->vehicles[0]['manufacturer_id'] = 'Nobody';

    importDrop($drop->write())->assertFailed();

    expect(Vehicle::count())->toBe(0);
});
