<?php

use App\Enums\SurfaceTypeEnum;
use App\Enums\UserRole;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('passes the validated filters to the Inertia page', function () {
    $admin = User::factory()->create(['role' => UserRole::ADMIN]);

    $this->actingAs($admin)
        ->get(route('admin.locations.index', [
            'page' => 3,
            'surface_type' => SurfaceTypeEnum::GRAVEL->value,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/location-index')
            ->where('page', '3')
            ->where('surface_type', SurfaceTypeEnum::GRAVEL->value)
        );
});

it('rejects a non-string surface type', function () {
    $admin = User::factory()->create(['role' => UserRole::ADMIN]);

    $this->actingAs($admin)
        ->get(route('admin.locations.index', [
            'page' => '3',
            'surface_type' => [SurfaceTypeEnum::GRAVEL->value],
        ]))
        ->assertSessionHasErrors('surface_type');
});
