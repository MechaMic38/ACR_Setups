<?php

use App\Models\Category;
use App\Models\Manufacturer;
use App\Models\SetupBlueprint;
use App\Models\SetupPreset;
use App\Models\Vehicle;

it('belongs to a category and manufacturer', function () {
    $category = Category::factory()->create();
    $manufacturer = Manufacturer::factory()->create();

    $vehicle = Vehicle::factory()
        ->for($category)
        ->for($manufacturer)
        ->create();

    expect($vehicle->category->is($category))->toBeTrue();
    expect($vehicle->manufacturer->is($manufacturer))->toBeTrue();
});

it('has a reference to a setup blueprint', function () {
    $blueprint = SetupBlueprint::factory()->create();

    $vehicle = Vehicle::factory()
        ->for($blueprint)
        ->create();

    expect($vehicle->setupBlueprint->is($blueprint))->toBeTrue();
});

it('has a reference to a setup preset', function () {
    $preset = SetupPreset::factory()->create();

    $vehicle = Vehicle::factory()
        ->for($preset)
        ->create();

    expect($vehicle->setupPreset->is($preset))->toBeTrue();
});
