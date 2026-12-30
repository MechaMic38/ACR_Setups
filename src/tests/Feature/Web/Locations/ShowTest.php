<?php

use App\Models\GameVersion;
use App\Models\Location;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    GameVersion::factory()->current()->create();
});

it('renders the location page with its resource and filters', function () {
    $location = Location::factory()->create();

    $this->get(route('locations.show', $location).'?page=2&vehicle_id=vehicle-123')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/location-show')
            ->where('location.id', (string) $location->id)
            ->where('location.name', $location->name)
            ->where('page', '2')
            ->where('vehicle_id', 'vehicle-123')
        );
});

it('provides null values for absent filters', function () {
    $location = Location::factory()->create();

    $this->get(route('locations.show', $location))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/location-show')
            ->where('location.id', (string) $location->id)
            ->where('page', null)
            ->where('vehicle_id', null)
        );
});

it('validates the page and vehicle filters', function (string $query, string $field) {
    $location = Location::factory()->create();

    $this->get(route('locations.show', $location)."?$query")
        ->assertSessionHasErrors($field);
})->with([
    'invalid page' => ['page=0', 'page'],
    'non-string vehicle ID' => ['vehicle_id[]=123', 'vehicle_id'],
]);

it('returns not found for a nonexistent location', function () {
    $this->get('/locations/nonexistent/setups')
        ->assertNotFound();
});
