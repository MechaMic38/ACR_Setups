<?php

use App\Models\GameVersion;
use App\Models\SetupBlueprint;
use App\Models\User;
use Tests\Support\SetupTestData;

beforeEach(function () {
    $this->context = SetupTestData::createStoreContext();
});

it('revises a setup and updates its associated configuration', function () {
    // Arrange
    $previousGameVersion = GameVersion::factory()->create();
    $previousBlueprint = SetupBlueprint::factory()->create();

    $setup = SetupTestData::createSetup(
        user: $this->context['user'],
        location: $this->context['location'],
        vehicle: $this->context['vehicle'],
        gameVersion: $previousGameVersion,
        configuration: SetupTestData::validConfiguration(),
        attributes: [
            'blueprint_id' => $previousBlueprint->getKey(),
            'needs_revision' => true,
        ],
    );

    $configuration = SetupTestData::validConfiguration();

    $configuration['settings']['Other.Lights.AdditionalLights'] = true;

    // Act
    $response = $this->actingAs($this->context['user'], 'sanctum')
        ->patchJson(
            route('api.setups.revision.revise', $setup),
            [
                'configuration' => $configuration,
            ],
        );

    // Assert
    $response->assertOk();

    $revisedSetup = $setup->fresh();

    expect($revisedSetup->gameVersion->is($this->context['gameVersion']))
        ->toBeTrue()
        ->and($revisedSetup->blueprint->is($this->context['blueprint']))
        ->toBeTrue()
        ->and($revisedSetup->needs_revision)->toBeFalse()
        ->and($revisedSetup->configuration->tires)
        ->toBe($configuration['tires'])
        ->and($revisedSetup->configuration->settings)
        ->toBe($configuration['settings']);
});

it('does not revise a setup with an invalid configuration', function () {
    // Arrange
    $originalConfiguration = SetupTestData::validConfiguration();

    $setup = SetupTestData::createSetup(
        user: $this->context['user'],
        location: $this->context['location'],
        vehicle: $this->context['vehicle'],
        gameVersion: $this->context['gameVersion'],
        configuration: $originalConfiguration,
        attributes: [
            'needs_revision' => true,
        ],
    );

    $newConfiguration = SetupTestData::validConfiguration();

    $newConfiguration['tires']['FrontLeft'] = 'InvalidCompound';

    // Act
    $response = $this->actingAs($this->context['user'], 'sanctum')
        ->patchJson(
            route('api.setups.revision.revise', $setup),
            [
                'configuration' => $newConfiguration,
            ],
        );

    // Assert
    $response->assertUnprocessable();

    $errorMessages = collect($response->json('errors'))
        ->flatten()
        ->implode(' ');

    expect($errorMessages)->toContain(
        'The tire ID for FrontLeft is not valid for the selected location.',
    );

    $unchangedSetup = $setup->fresh();

    expect($unchangedSetup->needs_revision)->toBeTrue()
        ->and($unchangedSetup->configuration->tires)
        ->toBe($originalConfiguration['tires'])
        ->and($unchangedSetup->configuration->settings)
        ->toBe($originalConfiguration['settings']);
});

it('requires tires and settings when revising a setup', function () {
    // Arrange
    $setup = SetupTestData::createSetup(
        user: $this->context['user'],
        location: $this->context['location'],
        vehicle: $this->context['vehicle'],
        gameVersion: $this->context['gameVersion'],
        attributes: [
            'needs_revision' => true,
        ],
    );

    // Act
    $response = $this->actingAs($this->context['user'], 'sanctum')
        ->patchJson(
            route('api.setups.revision.revise', $setup),
            [
                'configuration' => [],
            ],
        );

    // Assert
    $response->assertUnprocessable()
        ->assertJsonValidationErrors([
            'configuration.tires',
            'configuration.settings',
        ]);

    expect($setup->fresh()->needs_revision)->toBeTrue();
});

it('does not allow unauthorized users to revise a setup', function () {
    // Arrange
    $setup = SetupTestData::createSetup(
        user: $this->context['user'],
        location: $this->context['location'],
        vehicle: $this->context['vehicle'],
        gameVersion: $this->context['gameVersion'],
        configuration: SetupTestData::validConfiguration(),
        attributes: [
            'needs_revision' => true,
        ],
    );

    $otherUser = User::factory()->create();

    // Act
    $response = $this->actingAs($otherUser, 'sanctum')
        ->patchJson(
            route('api.setups.revision.revise', $setup),
            [
                'configuration' => SetupTestData::validConfiguration(),
            ],
        );

    // Assert
    $response->assertForbidden();

    expect($setup->fresh()->needs_revision)->toBeTrue();
});
