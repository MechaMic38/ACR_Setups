<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('requires authentication', function () {
    $this->get(route('profile.setups.index'))
        ->assertRedirect(route('login'));
});

it('renders the user setup index with the supplied filters', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('profile.setups.index', [
        'page' => 2,
        'vehicle_id' => 'vehicle-id',
        'location_id' => 'location-id',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('profile/user-setup-index')
            ->where('page', '2')
            ->where('vehicle_id', 'vehicle-id')
            ->where('location_id', 'location-id')
            ->etc()
        );
});

it('rejects invalid query parameters', function (array $query, array $errors) {
    $this->actingAs(User::factory()->create());

    $this->from(route('profile.setups.index'))
        ->get(route('profile.setups.index', $query))
        ->assertSessionHasErrors($errors);
})->with([
    'page must be a positive integer' => [
        ['page' => 0],
        ['page'],
    ],
    'page must be an integer' => [
        ['page' => 'invalid'],
        ['page'],
    ],
    'vehicle_id must be a string' => [
        ['vehicle_id' => ['invalid']],
        ['vehicle_id'],
    ],
    'location_id must be a string' => [
        ['location_id' => ['invalid']],
        ['location_id'],
    ],
]);
