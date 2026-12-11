<?php

use App\Models\GameVersion;
use App\Models\Location;
use App\Models\Setup;
use App\Models\SetupBlueprint;
use App\Models\User;
use App\Models\Vehicle;

it('belongs to a user', function () {
    $user = User::factory()->create();

    $setup = Setup::factory()
        ->for($user)
        ->create();

    expect($setup->user->is($user))->toBeTrue();
});

it('is tied to a location and a vehicle', function () {
    $location = Location::factory()->create();
    $vehicle = Vehicle::factory()->create();

    $setup = Setup::factory()
        ->for($location)
        ->for($vehicle)
        ->create();

    expect($setup->location->is($location))->toBeTrue();
    expect($setup->vehicle->is($vehicle))->toBeTrue();
});

it('is tied to a game version', function () {
    $gameVersion = GameVersion::factory()->create();

    $setup = Setup::factory()
        ->for($gameVersion)
        ->create();

    expect($setup->gameVersion->is($gameVersion))->toBeTrue();
});

it('is tied to a setup blueprint', function () {
    $blueprint = SetupBlueprint::factory()->create();

    $setup = Setup::factory()
        ->for($blueprint, 'blueprint')
        ->create();

    expect($setup->blueprint->is($blueprint))->toBeTrue();
});

it('has an associated setup configuration', function () {
    $setup = Setup::factory()
        ->withConfiguration()
        ->create();

    expect($setup->configuration)->not->toBeNull();

    expect($setup->configuration->setup->is($setup))->toBeTrue();
});
