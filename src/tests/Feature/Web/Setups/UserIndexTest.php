<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('renders the user setup index with the supplied filters', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->get(route('users.setups.index', $user) . '?page=2&vehicle_id=vehicle-id&location_id=location-id')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('setups/user-index')
            ->where('user.id', (string) $user->id)
            ->where('user.username', $user->username)
            ->where('page', '2')
            ->where('vehicle_id', 'vehicle-id')
            ->where('location_id', 'location-id')
            ->etc()
        );
});

it('rejects invalid query parameters', function (string $query, array $errors) {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->from(route('users.setups.index', $user))
        ->get(route('users.setups.index', $user) . "?$query")
        ->assertSessionHasErrors($errors);
})->with([
    'page must be a positive integer' => [
        'page=0',
        ['page'],
    ],
    'page must be an integer' => [
        'page=invalid',
        ['page'],
    ],
    'vehicle_id must be a string' => [
        'vehicle_id[]=invalid',
        ['vehicle_id'],
    ],
    'location_id must be a string' => [
        'location_id[]=invalid',
        ['location_id'],
    ],
]);
