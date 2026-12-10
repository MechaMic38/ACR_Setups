<?php

use App\Enums\SurfaceConditionEnum;
use App\Models\Location;
use App\Models\Tire;
use Illuminate\Support\Facades\Storage;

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

it('includes the location tires when requested', function () {
    $tire1 = Tire::factory()->create();
    $tire2 = Tire::factory()->create();

    // This tire isn't available at the location.
    Tire::factory()->create();

    $location = Location::factory()->create([
        'tire_compound_ids' => [
            $tire1->id,
            $tire2->id,
        ],
    ]);

    $this->getJson(route('api.locations.show', [
        'location' => $location,
        'with_tires' => true,
    ]))
        ->assertOk()
        ->assertJsonStructure([
            'tires',
        ])
        ->assertJsonCount(2, 'tires')
        ->assertJsonFragment(['id' => $tire1->id])
        ->assertJsonFragment(['id' => $tire2->id]);
});

it('does not include tires when explicitly disabled', function () {
    $tire = Tire::factory()->create();

    $location = Location::factory()->create([
        'tire_compound_ids' => [$tire->id],
    ]);

    $this->getJson(route('api.locations.show', [
        'location' => $location,
        'with_tires' => false,
    ]))
        ->assertOk()
        ->assertJsonMissingPath('tires');
});

it('correctly serializes tire attributes and enums when included in a location', function () {
    $tire = Tire::factory()->create([
        'name' => 'Tarmac Soft',
        'description' => 'A soft compound for tarmac.',
    ]);

    $location = Location::factory()->create([
        'tire_compound_ids' => [$tire->id],
    ]);

    $surfaceConditions = $tire->surface_conditions
        ->map(fn (SurfaceConditionEnum $condition) => $condition->value)
        ->values()
        ->all();

    $this->getJson(route('api.locations.show', [
        'location' => $location,
        'with_tires' => true,
    ]))
        ->assertOk()
        ->assertJsonStructure([
            'tires' => [
                [
                    'id',
                    'name',
                    'description',
                    'type',
                    'surfaceConditions',
                ],
            ],
        ])
        ->assertJsonPath('tires.0.id', $tire->id)
        ->assertJsonPath('tires.0.name', 'Tarmac Soft')
        ->assertJsonPath(
            'tires.0.description',
            'A soft compound for tarmac.'
        )
        ->assertJsonPath('tires.0.type', $tire->type->value)
        ->assertJsonPath('tires.0.surfaceConditions', $surfaceConditions);
});
