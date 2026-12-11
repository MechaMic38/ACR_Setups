<?php

use App\Enums\UserRole;
use App\Models\User;

it('provides profile information to the user', function () {
    $user = User::factory()->create([
        'username' => 'MechaMic_38',
        'email' => 'acr-mecha@example.com'
    ]);

    $this->actingAs($user, 'sanctum')
        ->getJson(route('api.profile.show'))
        ->assertOk()
        ->assertExactJson([
            'id' => $user->id,
            'username' => 'MechaMic_38',
            'email' => 'acr-mecha@example.com',
            'role' => UserRole::USER->value,
        ]);
});
