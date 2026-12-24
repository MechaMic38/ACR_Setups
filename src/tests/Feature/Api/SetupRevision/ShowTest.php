<?php

use App\Models\SetupConfiguration;
use Tests\Support\SetupTestData;

beforeEach(function () {
    $this->context = SetupTestData::createStoreContext();
});

it('returns the revision analysis for a setup', function () {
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

    // Act
    $response = $this->actingAs($this->context['user'])
        ->getJson(route('api.setups.revision.show', $setup));

    // Assert
    $response->assertOk();

    $analysis = $response->json();

    expect($analysis)->toHaveKeys([
        'tires',
        'settings',
        'compatible',
        'reasons',
    ])
        ->and($analysis['compatible'])->toBeTrue()
        ->and($analysis['reasons'])->toBe([]);

    foreach (SetupConfiguration::TIRE_POSITIONS as $position) {
        expect($analysis['tires'][$position]['status'])
            ->toBe('compatible');
    }

    expect($analysis['settings']['Other.Lights.AdditionalLights']['status'])
        ->toBe('compatible');
});

it('returns new and removed settings in the revision analysis', function () {
    // Arrange
    $blueprint = $this->context['blueprint'];

    $blueprintSettings = $blueprint->settings;

    $blueprintSettings['New.TestSetting'] = [
        'type' => 'boolean',
    ];

    $blueprint->update([
        'settings' => $blueprintSettings,
    ]);

    $configuration = SetupTestData::validConfiguration();

    $configuration['settings']['Removed.TestSetting'] = true;

    $setup = SetupTestData::createSetup(
        user: $this->context['user'],
        location: $this->context['location'],
        vehicle: $this->context['vehicle'],
        gameVersion: $this->context['gameVersion'],
        configuration: $configuration,
        attributes: [
            'needs_revision' => true,
        ],
    );

    // Act
    $response = $this->actingAs($this->context['user'])
        ->getJson(route('api.setups.revision.show', $setup));

    // Assert
    $response->assertOk();

    $analysis = $response->json();

    expect($analysis['compatible'])->toBeFalse()
        ->and($analysis['settings']['New.TestSetting']['status'])
        ->toBe('new')
        ->and($analysis['settings']['Removed.TestSetting']['status'])
        ->toBe('removed')
        ->and($analysis['settings']['Other.Lights.AdditionalLights']['status'])
        ->toBe('compatible')
        ->and($analysis['reasons'])->toContain(
            'New.TestSetting: This field is required.',
            'Removed.TestSetting: This setting is not recognized for the selected vehicle.',
        );
});
