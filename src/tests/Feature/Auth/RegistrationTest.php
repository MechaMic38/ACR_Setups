<?php

use App\Models\User;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('admin.dashboard', absolute: false));
});

test('new users cannot register with an already used username', function () {
    $user = User::factory()->create(['username' => 'MechaMic_38']);

    $response = $this->post(route('register.store'), [
        'name' => 'MechaMic_38',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $response->assertInvalid(['name']);

    $this->assertGuest();
});

test('new users cannot register with an already used email', function () {
    $user = User::factory()->create(['email' => 'mecha@example.com']);

    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'mecha@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $response->assertInvalid(['email']);

    $this->assertGuest();
});
