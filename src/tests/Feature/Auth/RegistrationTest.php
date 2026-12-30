<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register', function () {
    $registeredAt = now()->startOfSecond();

    $this->travelTo($registeredAt);

    $response = $this->post(route('register.store'), [
        'name' => 'TestUser',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $user = User::where('email', 'test@example.com')->firstOrFail();

    $this->assertAuthenticatedAs($user);

    $response->assertRedirect(route('admin.dashboard', absolute: false));

    expect($user->username)->toBe('TestUser')
        ->and($user->email)->toBe('test@example.com')
        ->and(Hash::check('password', $user->password))->toBeTrue()
        ->and($user->password_set_at->equalTo($registeredAt))->toBeTrue()
        ->and($user->email_verified_at)->toBeNull();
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
