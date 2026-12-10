<?php

use App\Enums\SurfaceConditionEnum;
use App\Models\Location;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\VehicleTestData;

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

it('renders the location selection page', function () {
    $this->get(route('setups.create.location'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('setup-wizard/location')
            ->etc()
        );
});

it('renders the vehicle selection page with the location id', function () {
    $location = Location::factory()->create();

    $this->get(route('setups.create.vehicle', [
        'location_id' => $location->id,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('setup-wizard/vehicle')
            ->where('location_id', $location->id)
            ->etc()
        );
});

it('requires an existing location for the vehicle selection page', function () {
    $this->get(route('setups.create.vehicle'))
        ->assertSessionHasErrors(['location_id']);

    $this->get(route('setups.create.vehicle', [
        'location_id' => 'non-existent',
    ]))
        ->assertSessionHasErrors(['location_id']);
});

it('renders the options page with the location and vehicle ids', function () {
    $location = Location::factory()->create();
    $vehicle = VehicleTestData::create();

    $this->get(route('setups.create.options', [
        'location_id' => $location->id,
        'vehicle_id' => $vehicle->id,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('setup-wizard/options')
            ->where('location_id', $location->id)
            ->where('vehicle_id', $vehicle->id)
            ->etc()
        );
});

it('requires existing location and vehicle ids for the options page', function () {
    $this->get(route('setups.create.options'))
        ->assertSessionHasErrors([
            'location_id',
            'vehicle_id',
        ]);

    $this->get(route('setups.create.options', [
        'location_id' => 'non-existent',
        'vehicle_id' => 'non-existent',
    ]))
        ->assertSessionHasErrors([
            'location_id',
            'vehicle_id',
        ]);
});

it('renders the configuration page with all required information', function () {
    $location = Location::factory()->create();
    $vehicle = VehicleTestData::create();
    $surfaceCondition = SurfaceConditionEnum::cases()[0]->value;

    $this->get(route('setups.create.configuration', [
        'location_id' => $location->id,
        'vehicle_id' => $vehicle->id,
        'surface_condition' => $surfaceCondition,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('setup-wizard/setup-creation')
            ->where('location_id', $location->id)
            ->where('vehicle_id', $vehicle->id)
            ->where('surface_condition', $surfaceCondition)
            ->etc()
        );
});

it('requires all parameters for the configuration page', function () {
    $this->get(route('setups.create.configuration'))
        ->assertSessionHasErrors([
            'location_id',
            'vehicle_id',
            'surface_condition',
        ]);
});
