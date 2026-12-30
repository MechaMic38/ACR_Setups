<?php

use App\Models\GameVersion;
use App\Models\Location;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    GameVersion::factory()->current()->create();
});

it('allows guests to retrieve an individual location', function () {
    $location = Location::factory()->create([
        'name' => 'Monte Carlo',
        'description' => 'A famous rally location.',
    ]);

    $this->getJson(route('api.locations.show', $location))
        ->assertOk()
        ->assertJsonStructure([
            'id',
            'name',
            'description',
            'surfaceType',
            'tireCompoundIds',
            'imgBannerPath',
            'imgBgPath',
        ])
        ->assertJsonPath('id', $location->id)
        ->assertJsonPath('name', 'Monte Carlo')
        ->assertJsonPath('description', 'A famous rally location.')
        ->assertJsonPath(
            'imgBannerPath',
            Storage::disk('public')->url($location->img_banner_path)
        )
        ->assertJsonPath(
            'imgBgPath',
            Storage::disk('public')->url($location->img_bg_path)
        )
        ->assertJsonMissingPath('tires');
});

it('returns 404 when the requested location does not exist', function () {
    $this->getJson(
        route('api.locations.show', '000000000000000000000000')
    )->assertNotFound();
});
