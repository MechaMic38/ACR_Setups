<?php

use App\Enums\SurfaceConditionEnum;
use App\Exceptions\SetupLimitReachedException;
use App\Models\GameVersion;
use App\Models\Location;
use App\Models\Setup;
use App\Models\SetupBlueprint;
use App\Models\SetupConfiguration;
use App\Models\User;
use App\Models\Vehicle;
use App\Services\SetupService;
use Illuminate\Database\Eloquent\ModelNotFoundException;

it('creates a setup with its configuration and associated entities', function () {
    // Arrange
    $user = User::factory()->create();
    $location = Location::factory()->create();
    $blueprint = SetupBlueprint::factory()->create();
    $vehicle = Vehicle::factory()
        ->for($blueprint)
        ->create();

    $gameVersion = GameVersion::factory()
        ->current()
        ->create();

    $data = [
        'surface_condition' => SurfaceConditionEnum::cases()[0],
        'location_id' => $location->getKey(),
        'vehicle_id' => $vehicle->getKey(),
    ];

    $configuration = [
        'tires' => [
            'FrontLeft' => 'TestCompound',
            'FrontRight' => 'TestCompound',
            'RearLeft' => 'TestCompound',
            'RearRight' => 'TestCompound',
        ],
        'settings' => [
            'TestSetting' => 38,
        ],
    ];

    // Act
    $setup = app(SetupService::class)->createSetup(
        $data,
        $configuration,
        $user
    );

    // Assert
    $setup = $setup->fresh();

    expect($setup)->not->toBeNull()
        ->and($setup->user->is($user))->toBeTrue()
        ->and($setup->location->is($location))->toBeTrue()
        ->and($setup->vehicle->is($vehicle))->toBeTrue()
        ->and($setup->gameVersion->is($gameVersion))->toBeTrue()
        ->and($setup->blueprint->is($blueprint))->toBeTrue()
        ->and($setup->configuration)->not->toBeNull()
        ->and($setup->configuration->tires)->toBe($configuration['tires'])
        ->and($setup->configuration->settings)->toBe($configuration['settings'])
        ->and((int) $user->fresh()->usage['setups_count'])->toBe(1);
});

it('does not create a setup when the user has reached their setup limit', function () {
    // Arrange
    config()->set('setups.limits.default', 1);

    $user = User::factory()->create();

    $user->usage = ['setups_count' => 1];
    $user->save();

    GameVersion::factory()
        ->current()
        ->create();

    // Act & Assert
    expect(fn () => app(SetupService::class)->createSetup(
        ['vehicle_id' => null],
        ['tires' => [], 'settings' => []],
        $user
    ))->toThrow(SetupLimitReachedException::class);

    expect(Setup::count())->toBe(0)
        ->and(SetupConfiguration::count())->toBe(0)
        ->and((int) $user->fresh()->usage['setups_count'])->toBe(1);
});

it('updates a setup and its configuration', function () {
    // Arrange
    $setup = Setup::factory()
        ->withConfiguration()
        ->create();

    // Act
    $updatedSetup = app(SetupService::class)->updateSetup(
        $setup,
        [
            'needs_revision' => true,
            'title' => 'Updated Title',
            'description' => 'Updated Description',
        ]
    );

    // Assert
    $updatedSetup = $updatedSetup->fresh();

    expect($updatedSetup->needs_revision)->toBeTrue()
        ->and($updatedSetup->title)->toBe('Updated Title')
        ->and($updatedSetup->description)->toBe('Updated Description');
});

it('updates a setup configuration', function () {
    // Arrange
    $setup = Setup::factory()
        ->withConfiguration()
        ->create();

    $configuration = [
        'tires' => [
            'FrontLeft' => 'UpdatedCompound',
            'FrontRight' => 'UpdatedCompound',
            'RearLeft' => 'UpdatedCompound',
            'RearRight' => 'UpdatedCompound',
        ],
        'settings' => [
            'TestSetting' => 99,
        ],
    ];

    // Act
    $updatedSetup = app(SetupService::class)->updateConfiguration(
        $setup,
        $configuration
    );

    // Assert
    $updatedSetup = $updatedSetup->fresh();

    expect($updatedSetup->configuration->tires)->toBe($configuration['tires'])
        ->and($updatedSetup->configuration->settings)->toBe($configuration['settings']);
});

it('revises a setup and its configuration using the current game version and vehicle blueprint', function () {
    // Arrange
    $previousGameVersion = GameVersion::factory()->create();
    $currentGameVersion = GameVersion::factory()
        ->current()
        ->create();

    $previousBlueprint = SetupBlueprint::factory()->create();
    $currentBlueprint = SetupBlueprint::factory()->create();

    $vehicle = Vehicle::factory()
        ->for($currentBlueprint)
        ->create();

    $setup = Setup::factory()
        ->for($vehicle)
        ->for($previousGameVersion, 'gameVersion')
        ->for($previousBlueprint, 'blueprint')
        ->withConfiguration()
        ->create([
            'needs_revision' => true,
        ]);

    $configuration = [
        'tires' => [
            'FrontLeft' => 'UpdatedCompound',
            'FrontRight' => 'UpdatedCompound',
            'RearLeft' => 'UpdatedCompound',
            'RearRight' => 'UpdatedCompound',
        ],
        'settings' => [
            'TestSetting' => 99,
        ],
    ];

    // Act
    $updatedSetup = app(SetupService::class)->reviseSetup(
        $setup,
        [
            // These values should be overwritten by the service.
            'game_version_id' => $previousGameVersion->getKey(),
            'blueprint_id' => $previousBlueprint->getKey(),
            'needs_revision' => true,
        ],
        $configuration,
    );

    // Assert
    $updatedSetup = $updatedSetup->fresh();

    expect($updatedSetup->gameVersion->is($currentGameVersion))->toBeTrue()
        ->and($updatedSetup->blueprint->is($currentBlueprint))->toBeTrue()
        ->and($updatedSetup->needs_revision)->toBeFalse()
        ->and($updatedSetup->configuration)->not->toBeNull()
        ->and($updatedSetup->configuration->tires)->toBe($configuration['tires'])
        ->and($updatedSetup->configuration->settings)->toBe($configuration['settings']);
});

it('deletes a setup and its configuration', function () {
    // Arrange
    $setup = Setup::factory()
        ->withConfiguration()
        ->create();

    $user = $setup->user;
    $user->usage = ['setups_count' => 1];
    $user->save();

    $setup->user()->associate($user);

    $setupId = $setup->getKey();

    expect(SetupConfiguration::find($setupId))->not->toBeNull();

    // Act
    app(SetupService::class)->deleteSetup($setup);

    // Assert
    expect(Setup::find($setupId))->toBeNull()
        ->and(SetupConfiguration::find($setupId))->toBeNull()
        ->and((int) $user->fresh()->usage['setups_count'])->toBe(0);
});

it('deletes all setups belonging to a user and releases their usage slots', function () {
    // Arrange
    $user = User::factory()->create();

    $setups = Setup::factory()
        ->count(3)
        ->for($user)
        ->withConfiguration()
        ->create();

    $user->usage = ['setups_count' => $setups->count()];
    $user->save();

    $setupIds = $setups->modelKeys();

    // Act
    app(SetupService::class)->deleteSetupsForUser($user);

    // Assert
    foreach ($setupIds as $setupId) {
        expect(Setup::find($setupId))->toBeNull()
            ->and(SetupConfiguration::find($setupId))->toBeNull();
    }

    expect((int) $user->fresh()->usage['setups_count'])->toBe(0);
});

it('does not create a setup when no current game version exists', function () {
    $user = User::factory()->create();

    expect(fn () => app(SetupService::class)->createSetup(
        ['vehicle_id' => null],
        ['tires' => [], 'settings' => []],
        $user
    ))->toThrow(ModelNotFoundException::class);

    expect(Setup::count())->toBe(0);
});
