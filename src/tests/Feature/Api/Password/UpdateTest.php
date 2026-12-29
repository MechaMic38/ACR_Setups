<?php

use App\Models\User;
use App\Services\AccountDeletionService;
use Illuminate\Support\Facades\Hash;

test('authenticated users can update their password', function () {
    $user = User::factory()->create([
        'password' => 'current-password',
        'password_set_at' => now()->subDay(),
    ]);

    $updatedAt = now()->startOfSecond();
    $this->travelTo($updatedAt);

    $response = $this->actingAs($user, 'sanctum')
        ->patchJson(route('api.profile.password.update'), [
            'current_password' => 'current-password',
            'password' => 'NewPassword123!',
            'password_confirmation' => 'NewPassword123!',
        ]);

    $response->assertOk()
        ->assertJson([
            'message' => 'Password updated successfully.',
        ]);

    $user->refresh();

    expect(Hash::check('NewPassword123!', $user->password))->toBeTrue()
        ->and(Hash::check('password', $user->password))->toBeFalse()
        ->and($user->password_set_at->equalTo($updatedAt))->toBeTrue();
});

test('password update requires the current password', function () {
    $user = User::factory()->create();

    $this->actingAs($user, 'sanctum')
        ->patchJson(route('api.profile.password.update'), [
            'password' => 'NewPassword123!',
            'password_confirmation' => 'NewPassword123!',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('current_password');

    expect(Hash::check('password', $user->fresh()->password))->toBeTrue();
});

test('password update rejects an incorrect current password', function () {
    $user = User::factory()->create([
        'password_set_at' => now()->subDay(),
    ]);

    $originalPassword = $user->password;
    $originalPasswordSetAt = $user->password_set_at;

    $this->actingAs($user, 'sanctum')
        ->patchJson(route('api.profile.password.update'), [
            'current_password' => 'incorrect-password',
            'password' => 'NewPassword123!',
            'password_confirmation' => 'NewPassword123!',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('current_password');

    $user->refresh();

    expect($user->password)->toBe($originalPassword)
        ->and($user->password_set_at->equalTo($originalPasswordSetAt))->toBeTrue();
});

test('password update requires authentication', function () {
    $this->patchJson(route('api.profile.password.update'), [
        'current_password' => 'password',
        'password' => 'NewPassword123!',
        'password_confirmation' => 'NewPassword123!',
    ])->assertUnauthorized();
});
