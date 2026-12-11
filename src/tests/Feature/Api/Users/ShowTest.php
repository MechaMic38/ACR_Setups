<?php

use App\Models\User;

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

it('returns a user with all administrator-visible fields', function () {
    $user = User::factory()->create();

    $response = $this->getJson(
        route('api.users.show', $user)
    );

    $response
        ->assertOk()
        ->assertExactJson([
            'id' => $user->id,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $user->role->value,
        ]);
});

it('returns 404 when the user does not exist', function () {
    $this->getJson(route('api.users.show', 'non-existent'))
        ->assertNotFound();
});
