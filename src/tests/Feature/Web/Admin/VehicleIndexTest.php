<?php

use App\Enums\UserRole;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('passes the validated filters to the Inertia page', function () {
    $admin = User::factory()->create(['role' => UserRole::ADMIN]);

    $this->actingAs($admin)
        ->get(route('admin.vehicles.index', [
            'page' => 3,
            'category_id' => 'category-123',
            'manufacturer_id' => 'manufacturer-123',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/vehicle-index')
            ->where('page', '3')
            ->where('category_id', 'category-123')
            ->where('manufacturer_id', 'manufacturer-123')
        );
});

it('rejects non-string relationship filters', function () {
    $admin = User::factory()->create(['role' => UserRole::ADMIN]);

    $this->actingAs($admin)
        ->get(route('admin.vehicles.index', [
            'page' => 3,
            'category_id' => ['category-123'],
            'manufacturer_id' => ['manufacturer-123'],
        ]))
        ->assertSessionHasErrors(['category_id', 'manufacturer_id']);
});
