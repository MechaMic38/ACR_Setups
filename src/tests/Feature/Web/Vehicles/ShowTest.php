<?php

use App\Models\GameVersion;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\VehicleTestData;

beforeEach(function () {
    GameVersion::factory()->current()->create();
});

it('renders the vehicle page with its resource and relationships', function () {
    $vehicle = VehicleTestData::create();

    $this->get(route('vehicles.show', $vehicle).'?page=3&location_id=location-123')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/vehicle-show')
            ->where('vehicle.id', (string) $vehicle->id)
            ->where('vehicle.name', $vehicle->name)
            ->has('vehicle.category')
            ->has('vehicle.manufacturer')
            ->where('page', '3')
            ->where('location_id', 'location-123')
        );
});

it('provides null values for absent filters', function () {
    $vehicle = VehicleTestData::create();

    $this->get(route('vehicles.show', $vehicle))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/vehicle-show')
            ->where('vehicle.id', (string) $vehicle->id)
            ->where('page', null)
            ->where('location_id', null)
        );
});

it('validates the page and location filters', function (string $query, string $field) {
    $vehicle = VehicleTestData::create();

    $this->get(route('vehicles.show', $vehicle)."?$query")
        ->assertSessionHasErrors($field);
})->with([
    'invalid page' => ['page=0', 'page'],
    'non-string location ID' => ['location_id[]=123', 'location_id'],
]);

it('returns not found for a nonexistent vehicle', function () {
    $this->get('/vehicles/nonexistent/setups')
        ->assertNotFound();
});
