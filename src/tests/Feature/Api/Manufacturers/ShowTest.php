<?php

use App\Models\Manufacturer;

it('allows guests to retrieve an individual manufacturer', function () {
    $manufacturer = Manufacturer::factory()->create([
        'name' => 'Rally Cars',
        'img_path' => 'images/manufacturers/default.png',
    ]);

    $this->getJson(route('api.manufacturers.show', $manufacturer))
        ->assertOk()
        ->assertExactJson([
            'id' => $manufacturer->id,
            'name' => 'Rally Cars',
            'imgPath' => 'http://localhost:8080/storage/images/manufacturers/default.png',
        ]);
});

it('returns 404 when the requested manufacturer does not exist', function () {
    $this->getJson(
        route('api.manufacturers.show', '000000000000000000000000')
    )->assertNotFound();
});
