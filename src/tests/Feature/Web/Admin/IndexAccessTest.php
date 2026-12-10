<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

dataset('admin index pages', [
    'categories' => ['/admin/categories', 'admin/category-index'],
    'locations' => ['/admin/locations', 'admin/location-index'],
    'manufacturers' => ['/admin/manufacturers', 'admin/manufacturer-index'],
    'users' => ['/admin/users', 'admin/user-index'],
    'vehicles' => ['/admin/vehicles', 'admin/vehicle-index'],
]);

it('redirects guests to login', function (string $uri) {
    $this->get($uri)->assertRedirect(route('login'));
})->with('admin index pages');

it('denies access to non-admin users', function (string $uri) {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get($uri)
        ->assertRedirect();
})->with('admin index pages');

it('renders the correct index page for administrators', function (
    string $uri,
    string $component
) {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->get("$uri?page=2")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component($component)
            ->where('page', '2')
        );
})->with('admin index pages');

it('validates pagination on all admin index pages', function (string $uri) {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->get("$uri?page=0")
        ->assertSessionHasErrors('page');
})->with('admin index pages');
