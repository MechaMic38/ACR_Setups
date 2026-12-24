<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\SetupTestData;

it('allows the owner to access the setup editor', function () {
    $user = User::factory()->create();
    $setup = SetupTestData::createSetup($user);

    $this->actingAs($user)
        ->get(route('setups.revise.configuration', $setup))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('setups/setup-revision')
            ->where('setup_id', $setup->id)
            ->etc()
        );
});

it('prevents another user from accessing the setup editor', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();

    $setup = SetupTestData::createSetup($owner);

    $this->actingAs($otherUser)
        ->get(route('setups.revise.configuration', $setup))
        ->assertForbidden();
});

it('requires authentication to access the setup editor', function () {
    $user = User::factory()->create();
    $setup = SetupTestData::createSetup($user);

    $this->get(route('setups.revise.configuration', $setup))
        ->assertRedirect(route('login'));
});

it('returns 404 when the setup does not exist', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('setups.revise.configuration', 'non-existent'))
        ->assertNotFound();
});
