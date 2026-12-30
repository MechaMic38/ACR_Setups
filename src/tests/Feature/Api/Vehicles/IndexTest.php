<?php

use App\Models\GameVersion;
use App\Models\Vehicle;
use Illuminate\Support\Facades\Storage;
use Tests\Support\VehicleTestData;

beforeEach(function () {
    GameVersion::factory()->current()->create();
});

it('allows guests to retrieve a paginated list of vehicles', function () {
    foreach (range(1, 16) as $i) {
        VehicleTestData::create();
    }

    $response = $this->getJson(route('api.vehicles.index'));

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
                    'manufacturer' => ['id', 'name'],
                    'category' => ['id', 'name'],
                    'imgPath',
                ],
            ],
            'links',
            'meta',
        ]);

    // Verify that image paths are converted into public URLs.
    $vehicle = Vehicle::firstOrFail();

    $response->assertJsonPath(
        'data.0.imgPath',
        Storage::disk('public')->url(
            $vehicle->img_path
        )
    );
});

it('respects the requested page size and page number', function () {
    foreach (range(1, 5) as $i) {
        VehicleTestData::create();
    }

    $this->getJson(route('api.vehicles.index', [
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

it('allows retrieving all vehicles without pagination', function () {
    foreach (range(1, 20) as $i) {
        VehicleTestData::create();
    }

    $this->getJson(route('api.vehicles.index', [
        'paginate' => false,
    ]))
        ->assertOk()
        ->assertJsonCount(20, 'data')
        ->assertJsonMissingPath('meta')
        ->assertJsonMissingPath('links');
});

it('filters vehicles by a case-insensitive partial name match', function () {
    $target1 = VehicleTestData::create([
        'name' => 'Lancia Delta Integrale',
    ]);

    $target2 = VehicleTestData::create([
        'name' => 'Lancia Stratos',
    ]);

    VehicleTestData::create([
        'name' => 'Ford Escort',
    ]);

    $this->getJson(route('api.vehicles.index', [
        'name' => 'lAnCiA',
    ]))
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonFragment(['id' => $target1->id])
        ->assertJsonFragment(['id' => $target2->id]);
});

use App\Models\Category;
use App\Models\Manufacturer;

it('filters vehicles by category and manufacturer', function () {
    $categoryA = Category::factory()->create();
    $categoryB = Category::factory()->create();

    $manufacturerA = Manufacturer::factory()->create();
    $manufacturerB = Manufacturer::factory()->create();

    $target = VehicleTestData::create([
        'category_id' => $categoryA->id,
        'manufacturer_id' => $manufacturerA->id,
    ]);

    $sameCategory = VehicleTestData::create([
        'category_id' => $categoryA->id,
        'manufacturer_id' => $manufacturerB->id,
    ]);

    $sameManufacturer = VehicleTestData::create([
        'category_id' => $categoryB->id,
        'manufacturer_id' => $manufacturerA->id,
    ]);

    $sameNeither = VehicleTestData::create([
        'category_id' => $categoryB->id,
        'manufacturer_id' => $manufacturerB->id,
    ]);

    // Category filter.
    $this->getJson(route('api.vehicles.index', [
        'category_id' => $categoryA->id,
    ]))
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonFragment(['id' => $target->id])
        ->assertJsonFragment(['id' => $sameCategory->id]);

    // Manufacturer filter.
    $this->getJson(route('api.vehicles.index', [
        'manufacturer_id' => $manufacturerA->id,
    ]))
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonFragment(['id' => $target->id])
        ->assertJsonFragment(['id' => $sameManufacturer->id]);

    // Combined filters use AND semantics.
    $this->getJson(route('api.vehicles.index', [
        'category_id' => $categoryA->id,
        'manufacturer_id' => $manufacturerA->id,
    ]))
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $target->id);
});

it('returns an empty collection when no vehicles match the filters', function () {
    VehicleTestData::create();

    $this->getJson(route('api.vehicles.index', [
        'name' => 'Nonexistent Vehicle',
    ]))
        ->assertOk()
        ->assertJsonCount(0, 'data')
        ->assertJsonPath('meta.total', 0);
});

it('rejects invalid page sizes', function (mixed $perPage) {
    $this->getJson(route('api.vehicles.index', [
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
