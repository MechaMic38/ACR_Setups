<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\SetupTestData;

it('allows guests to view a setup', function () {
    $user = User::factory()->create();
    $setup = SetupTestData::createSetup($user);

    $this->get(route('setups.show', $setup))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/setup-show')
            ->where('setup_id', $setup->id)
            ->etc()
        );
});

it('allows authenticated users to view a setup', function () {
    $owner = User::factory()->create();
    $viewer = User::factory()->create();

    $setup = SetupTestData::createSetup($owner);

    $this->actingAs($viewer)
        ->get(route('setups.show', $setup))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/setup-show')
            ->where('setup_id', $setup->id)
            ->etc()
        );
});

it('returns 404 when the setup does not exist', function () {
    $this->get(route('setups.show', 'non-existent'))
        ->assertNotFound();
});
