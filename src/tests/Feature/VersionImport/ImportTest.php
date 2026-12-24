<?php

use App\Models\Category;
use App\Models\GameVersion;
use App\Models\Location;
use App\Models\Manufacturer;
use App\Models\SetupBlueprint;
use App\Models\SetupDefinition;
use App\Models\SetupPreset;
use App\Models\Tire;
use App\Models\Vehicle;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Tests\Support\GameDrop;
use Tests\Support\GameVersionImportTestData;

beforeEach(function () {
    Storage::fake('public');
});

afterEach(fn () => GameDrop::cleanUp());

test('imports a first version and keeps the in-game ids', function () {
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->withImages()->write())->assertSuccessful();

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
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->write())->assertSuccessful();

    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->write())->assertFailed();

    expect(GameVersion::count())->toBe(1)->and(SetupBlueprint::count())->toBe(2);
});

test('stores images under the model storage paths and saves those paths', function () {
    GameVersionImportTestData::importDrop(GameDrop::make()->withImages()->write())->assertSuccessful();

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

    GameVersionImportTestData::importDrop(GameDrop::make()->write())->assertSuccessful();
});

test('keeps the existing images when a later drop does not contain them', function () {
    GameVersionImportTestData::importDrop(GameDrop::make('1.0')->withImages()->write())->assertSuccessful();
    $path = Vehicle::find('VehicleA')->img_path;

    GameVersionImportTestData::importDrop(GameDrop::make('1.1')->write())->assertSuccessful(); // no image files this time

    expect(Vehicle::find('VehicleA')->img_path)->toBe($path);
});
