<?php

use App\Enums\UserRole;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('passes the validated filters to the Inertia page', function () {
    $admin = User::factory()->create(['role' => UserRole::ADMIN]);

    $this->actingAs($admin)
        ->get(route('admin.users.index', [
            'page' => 3,
            'role' => UserRole::USER->value,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/user-index')
            ->where('page', '3')
            ->where('role', UserRole::USER)
        );
});

it('rejects a non-string user role', function () {
    $admin = User::factory()->create(['role' => UserRole::ADMIN]);

    $this->actingAs($admin)
        ->get(route('admin.users.index', [
            'page' => '3',
            'role' => [UserRole::USER->value],
        ]))
        ->assertSessionHasErrors('role');
});
