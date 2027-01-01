<?php

use App\Models\Manufacturer;
use Illuminate\Support\Facades\Storage;

it('allows guests to retrieve an individual manufacturer', function () {
    $manufacturer = Manufacturer::factory()->create([
        'name' => 'Rally Cars',
        'img_path' => 'images/manufacturers/default.png',
    ]);

    $this->getJson(route('api.manufacturers.show', $manufacturer))
        ->assertOk()
        ->assertJsonStructure([
            'id',
            'name',
            'imgPath',
        ])
        ->assertJsonPath('id', $manufacturer->id)
        ->assertJsonPath('name', 'Rally Cars')
        ->assertJsonPath(
            'imgPath',
            Storage::disk('public')->url($manufacturer->img_path)
        );
});

it('returns 404 when the requested manufacturer does not exist', function () {
    $this->getJson(
        route('api.manufacturers.show', '000000000000000000000000')
    )->assertNotFound();
});
