<?php

use App\Models\GameVersion;
use Illuminate\Support\Facades\Storage;
use Tests\Support\VehicleTestData;

beforeEach(function () {
    GameVersion::factory()->current()->create();
});

it('allows guests to retrieve an individual vehicle with its relationships', function () {
    $vehicle = VehicleTestData::create([
        'name' => 'Lancia Delta Integrale',
        'img_path' => 'images/vehicles/lancia_delta.webp',
    ]);

    $this->getJson(route('api.vehicles.show', $vehicle))
        ->assertOk()
        ->assertJsonStructure([
            'id',
            'name',
            'manufacturer' => ['id', 'name'],
            'category' => ['id', 'name'],
            'imgPath',
        ])
        ->assertJsonPath('id', $vehicle->id)
        ->assertJsonPath('name', 'Lancia Delta Integrale')
        ->assertJsonPath(
            'imgPath',
            Storage::disk('public')->url($vehicle->img_path)
        )
        ->assertJsonPath('category.id', $vehicle->category_id)
        ->assertJsonPath('manufacturer.id', $vehicle->manufacturer_id);
});

it('returns 404 when the requested vehicle does not exist', function () {
    $this->getJson(
        route('api.vehicles.show', '000000000000000000000000')
    )->assertNotFound();
});
