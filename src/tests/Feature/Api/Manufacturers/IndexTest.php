<?php

use App\Models\Manufacturer;

it('allows guests to retrieve a paginated list of manufacturers', function () {
    Manufacturer::factory()->count(16)->create();

    $response = $this->getJson(route('api.manufacturers.index'));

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
                    'imgPath',
                ],
            ],
            'links',
            'meta',
        ]);

    // CategoryResource must remain lightweight.
    $response
        ->assertJsonMissingPath('data.0.vehicles');
});

it('respects the requested page size and page number', function () {
    Manufacturer::factory()->count(5)->create();

    $response = $this->getJson(route('api.manufacturers.index', [
        'per_page' => 2,
        'page' => 2,
    ]));

    $response
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('meta.current_page', 2)
        ->assertJsonPath('meta.per_page', 2)
        ->assertJsonPath('meta.total', 5)
        ->assertJsonPath('meta.last_page', 3);
});

it('filters manufacturers by a case-insensitive partial name match', function () {
    $target1 = Manufacturer::factory()->create([
        'name' => 'Rally Cars',
    ]);

    $target2 = Manufacturer::factory()->create([
        'name' => 'Classic Rally',
    ]);

    Manufacturer::factory()->create([
        'name' => 'Road Cars',
    ]);

    $response = $this->getJson(route('api.manufacturers.index', [
        'name' => 'rAlLy',
    ]));

    $response
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonFragment(['id' => $target1->id])
        ->assertJsonFragment(['id' => $target2->id]);
});

it('returns an empty collection when no manufacturers match the search', function () {
    Manufacturer::factory()->create([
        'name' => 'Rally Cars',
    ]);

    $response = $this->getJson(route('api.manufacturers.index', [
        'name' => 'Aircraft',
    ]));

    $response
        ->assertOk()
        ->assertJsonCount(0, 'data')
        ->assertJsonPath('meta.total', 0);
});

it('rejects invalid page sizes', function (mixed $perPage) {
    $this->getJson(route('api.manufacturers.index', [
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
