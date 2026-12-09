<?php

use App\Models\Category;

it('allows guests to retrieve an individual category', function () {
    $category = Category::factory()->create([
        'name' => 'Rally Cars',
    ]);

    $this->getJson(route('api.categories.show', $category))
        ->assertOk()
        ->assertExactJson([
            'id' => $category->id,
            'name' => 'Rally Cars',
        ]);
});

it('returns 404 when the requested category does not exist', function () {
    $this->getJson(
        route('api.categories.show', '000000000000000000000000')
    )->assertNotFound();
});
