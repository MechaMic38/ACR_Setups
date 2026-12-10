<?php

use App\Models\Setup;
use App\Models\User;
use Tests\Support\SetupTestData;

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

it('deletes a user successfully', function () {
    $user = User::factory()->create();

    $response = $this->deleteJson(
        route('api.users.destroy', $user)
    );

    $response->assertNoContent();

    expect(User::find($user->id))->toBeNull();
});

it('returns 404 when the user does not exist', function () {
    $this->deleteJson(
        route('api.users.destroy', 'non-existent')
    )->assertNotFound();
});

it('deletes a user and all their setups and configurations', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();

    // Create three setups for the user being deleted.
    $setups = collect(range(1, 3))
        ->map(fn () => SetupTestData::createSetup($user));

    // Keep references to their configurations.
    $configurations = $setups->map(
        fn (Setup $setup) => $setup->configuration()->firstOrFail()
    );

    // Create an unrelated setup that must remain untouched.
    $otherSetup = SetupTestData::createSetup($otherUser);
    $otherConfiguration = $otherSetup->configuration()->firstOrFail();

    $response = $this->deleteJson(
        route('api.users.destroy', $user)
    );

    $response->assertNoContent();

    // User must be deleted.
    expect(User::find($user->id))->toBeNull();

    // All associated setups must be deleted.
    foreach ($setups as $setup) {
        expect(Setup::find($setup->id))->toBeNull();
    }

    // All associated configurations must be deleted.
    foreach ($configurations as $configuration) {
        expect(
            $configuration::find($configuration->id)
        )->toBeNull();
    }

    // Other users' data must remain untouched.
    expect(Setup::find($otherSetup->id))->not->toBeNull()
        ->and(
            $otherConfiguration::find($otherConfiguration->id)
        )->not->toBeNull();
});
