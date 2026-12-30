<?php

use App\Models\GameVersion;
use App\Models\Location;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    GameVersion::factory()->current()->create();
});

it('allows guests to retrieve a paginated list of locations', function () {
    Location::factory()->count(16)->create();

    $response = $this->getJson(route('api.locations.index'));

    $response
        ->assertOk()
        ->assertJsonCount(15, 'data')
        ->assertJsonPath('meta.current_page', 1)
        ->assertJsonPath('meta.per_page', 15)
        ->assertJsonPath('meta.total', 16)
        ->assertJsonPath('meta.last_page', 2)
        ->assertJsonStructure([
            'data' => [
                [
                    'id',
                    'name',
                    'description',
                    'surfaceType',
                    'tireCompoundIds',
                    'imgBannerPath',
                    'imgBgPath',
                ],
            ],
            'links',
            'meta',
        ]);

    // Tires aren't included by default.
    $response->assertJsonMissingPath('data.0.tires');

    $location = Location::firstOrFail();

    $response->assertJsonPath(
        'data.0.imgBannerPath',
        Storage::disk('public')->url($location->img_banner_path)
    );
});

it('respects the requested page size and page number', function () {
    Location::factory()->count(5)->create();

    $this->getJson(route('api.locations.index', [
        'per_page' => 2,
        'page' => 2,
    ]))
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('meta.current_page', 2)
        ->assertJsonPath('meta.per_page', 2)
        ->assertJsonPath('meta.total', 5)
        ->assertJsonPath('meta.last_page', 3);
});

it('allows retrieving all locations without pagination', function () {
    Location::factory()->count(20)->create();

    $this->getJson(route('api.locations.index', [
        'paginate' => false,
    ]))
        ->assertOk()
        ->assertJsonCount(20, 'data')
        ->assertJsonMissingPath('meta')
        ->assertJsonMissingPath('links');
});

it('filters locations by a case-insensitive partial name match', function () {
    $target1 = Location::factory()->create([
        'name' => 'Monte Carlo',
    ]);

    $target2 = Location::factory()->create([
        'name' => 'Rally Monte Carlo',
    ]);

    Location::factory()->create([
        'name' => 'Finland Rally',
    ]);

    $this->getJson(route('api.locations.index', [
        'name' => 'mOnTe',
    ]))
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonFragment(['id' => $target1->id])
        ->assertJsonFragment(['id' => $target2->id]);
});

use App\Enums\SurfaceTypeEnum;

it('filters locations by surface type', function () {
    $surfaceTypes = SurfaceTypeEnum::cases();

    $targetType = $surfaceTypes[0];
    $otherType = $surfaceTypes[1];

    $target1 = Location::factory()->create([
        'surface_type' => $targetType,
    ]);

    $target2 = Location::factory()->create([
        'surface_type' => $targetType,
    ]);

    Location::factory()->create([
        'surface_type' => $otherType,
    ]);

    $this->getJson(route('api.locations.index', [
        'surface_type' => $targetType->value,
    ]))
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonFragment(['id' => $target1->id])
        ->assertJsonFragment(['id' => $target2->id]);
});

it('combines name and surface type filters', function () {
    $surfaceTypes = SurfaceTypeEnum::cases();

    $targetType = $surfaceTypes[0];
    $otherType = $surfaceTypes[1];

    $target = Location::factory()->create([
        'name' => 'Monte Carlo',
        'surface_type' => $targetType,
    ]);

    Location::factory()->create([
        'name' => 'Monte Carlo Gravel',
        'surface_type' => $otherType,
    ]);

    Location::factory()->create([
        'name' => 'Finland Rally',
        'surface_type' => $targetType,
    ]);

    $this->getJson(route('api.locations.index', [
        'name' => 'Monte',
        'surface_type' => $targetType->value,
    ]))
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $target->id);
});

it('returns an empty collection when no locations match the filters', function () {
    Location::factory()->create();

    $this->getJson(route('api.locations.index', [
        'name' => 'Nonexistent Location',
    ]))
        ->assertOk()
        ->assertJsonCount(0, 'data')
        ->assertJsonPath('meta.total', 0);
});

it('rejects invalid page sizes', function (mixed $perPage) {
    $this->getJson(route('api.locations.index', [
        'per_page' => $perPage,
    ]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('per_page');
})->with([
    'zero' => 0,
    'negative' => -1,
    'too large' => 101,
    'not an integer' => 'abc',
]);

it('rejects invalid surface types', function () {
    $this->getJson(route('api.locations.index', [
        'surface_type' => 'invalid-surface',
    ]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('surface_type');
});
