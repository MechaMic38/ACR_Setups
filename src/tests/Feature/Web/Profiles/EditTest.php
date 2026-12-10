<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('requires authentication', function () {
    $this->get(route('settings.profile.edit'))
        ->assertRedirect(route('login'));
});

it('renders the profile settings page', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('settings.profile.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('settings/profile')
            ->where('mustVerifyEmail', true)
            ->where('status', null)
            ->etc()
        );
});

it('passes the current session status to the page', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->withSession([
            'status' => 'verification-link-sent',
        ])
        ->get(route('settings.profile.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('settings/profile')
            ->where('status', 'verification-link-sent')
            ->etc()
        );
});
