<?php

use App\Models\User;
use Tests\Support\SetupTestData;

it('requires authentication', function () {
    $this->delete(route('settings.account.destroy'))
        ->assertRedirect(route('login'));
});

it('requires the current password', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->from(route('settings.account.edit'))
        ->delete(route('settings.account.destroy'), [])
        ->assertRedirect(route('settings.account.edit'))
        ->assertSessionHasErrors(['password']);

    $this->assertAuthenticatedAs($user);

    expect(User::find($user->id))->not->toBeNull();
});

it('rejects an incorrect current password', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->from(route('settings.account.edit'))
        ->delete(route('settings.account.destroy'), [
            'password' => 'incorrect-password',
        ])
        ->assertRedirect(route('settings.account.edit'))
        ->assertSessionHasErrors(['password']);

    $this->assertAuthenticatedAs($user);

    expect(User::find($user->id))->not->toBeNull();
});

it('deletes the account and logs the user out', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->delete(route('settings.account.destroy'), [
            'password' => 'password',
        ])
        ->assertRedirect('/');

    expect(User::find($user->id))->toBeNull();

    $this->assertGuest();
});

it('does not delete the user setups when the current password is incorrect', function () {
    $user = User::factory()->create();

    $setup = SetupTestData::createSetup($user);
    $configuration = $setup->configuration()->firstOrFail();

    $this->actingAs($user)
        ->delete(route('settings.account.destroy'), [
            'password' => 'incorrect-password',
        ])
        ->assertSessionHasErrors(['password']);

    expect(User::find($user->id))->not->toBeNull()
        ->and($setup::find($setup->id))->not->toBeNull()
        ->and($configuration::find($configuration->id))->not->toBeNull();
});

it('does not allow accounts without a local password to use password-based deletion', function () {
    $user = User::factory()->create([
        'password_set_at' => null,
    ]);

    $this->actingAs($user)
        ->from(route('settings.account.edit'))
        ->delete(route('settings.account.destroy'), [
            'password' => 'password',
        ])
        ->assertForbidden();

    $this->assertAuthenticatedAs($user);

    expect(User::find($user->id))->not->toBeNull();
});

it('deletes the account and all associated setups and configurations', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();

    // Create multiple setups for the account being deleted.
    $setups = collect(range(1, 3))
        ->map(fn () => SetupTestData::createSetup($user));

    $configurations = $setups->map(
        fn ($setup) => $setup->configuration()->firstOrFail()
    );

    // Create unrelated data that must remain untouched.
    $otherSetup = SetupTestData::createSetup($otherUser);
    $otherConfiguration = $otherSetup->configuration()->firstOrFail();

    $response = $this->actingAs($user)
        ->delete(route('settings.account.destroy'), [
            'password' => 'password',
        ]);

    $response->assertRedirect('/');

    // The account must be deleted.
    expect(User::find($user->id))->toBeNull();

    // All associated setups must be deleted.
    foreach ($setups as $setup) {
        expect($setup::find($setup->id))->toBeNull();
    }

    // All associated configurations must be deleted.
    foreach ($configurations as $configuration) {
        expect($configuration::find($configuration->id))->toBeNull();
    }

    // Unrelated data must remain untouched.
    expect(User::find($otherUser->id))->not->toBeNull()
        ->and($otherSetup::find($otherSetup->id))->not->toBeNull()
        ->and($otherConfiguration::find($otherConfiguration->id))->not->toBeNull();

    // The deleted account must no longer be authenticated.
    $this->assertGuest();
});
