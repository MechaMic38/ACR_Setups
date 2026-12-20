<?php

use App\Models\SetupConfiguration;
use App\Services\SetupRevisionAnalysisService;
use App\Validation\SetupConfigurationValidator;

beforeEach(function () {
    $this->service = new SetupRevisionAnalysisService(
        new SetupConfigurationValidator(),
    );

    $this->validTireIds = [
        'TarmacSoft',
        'GravelSoft',
    ];

    $this->validTires = array_fill_keys(
        SetupConfiguration::TIRE_POSITIONS,
        'TarmacSoft',
    );

    $this->blueprintSettings = [
        'abs' => [
            'type' => 'boolean',
        ],

        'gear' => [
            'type' => 'integer',
            'range' => [
                'min' => 1,
                'max' => 6,
            ],
        ],

        'camber' => [
            'type' => 'float',
            'range' => [
                'min' => -3.0,
                'max' => 3.0,
            ],
        ],

        'compound' => [
            'type' => 'database_reference_set',
            'options' => [
                'Soft',
                'Medium',
            ],
        ],
    ];

    $this->validConfiguration = [
        'tires' => $this->validTires,

        'settings' => [
            'abs' => true,
            'gear' => 3,
            'camber' => -0.5,
            'compound' => 'Soft',
        ],
    ];
});

/*
|--------------------------------------------------------------------------
| Fully compatible configuration
|--------------------------------------------------------------------------
*/

it('returns a compatible analysis when all configuration values are valid', function () {
    $analysis = $this->service->analyze(
        $this->validTireIds,
        $this->blueprintSettings,
        $this->validConfiguration,
    );

    expect($analysis->isCompatible())->toBeTrue()
        ->and($analysis->reasons())->toBe([]);

    foreach (SetupConfiguration::TIRE_POSITIONS as $position) {
        expect($analysis->tires[$position])->toMatchArray([
            'value' => 'TarmacSoft',
            'status' => 'compatible',
            'errors' => [],
        ]);
    }

    foreach ($this->blueprintSettings as $setting => $rules) {
        expect($analysis->settings[$setting]['status'])
            ->toBe('compatible')
            ->and($analysis->settings[$setting]['errors'])
            ->toBe([]);
    }
});

/*
|--------------------------------------------------------------------------
| New settings
|--------------------------------------------------------------------------
*/

it('identifies settings introduced by the new blueprint', function () {
    $blueprintSettings = $this->blueprintSettings;

    $blueprintSettings['new_setting'] = [
        'type' => 'integer',
        'range' => [
            'min' => 0,
            'max' => 10,
        ],
    ];

    $analysis = $this->service->analyze(
        $this->validTireIds,
        $blueprintSettings,
        $this->validConfiguration,
    );

    expect($analysis->settings['new_setting'])->toMatchArray([
        'value' => null,
        'status' => 'new',
        'errors' => [
            'This field is required.',
        ],
    ]);
});

/*
|--------------------------------------------------------------------------
| Removed settings
|--------------------------------------------------------------------------
*/

it('identifies settings removed from the new blueprint', function () {
    $configuration = $this->validConfiguration;

    $configuration['settings']['removed_setting'] = 'OldValue';

    $analysis = $this->service->analyze(
        $this->validTireIds,
        $this->blueprintSettings,
        $configuration,
    );

    expect($analysis->settings['removed_setting'])->toMatchArray([
        'value' => 'OldValue',
        'status' => 'removed',
        'errors' => [
            'This setting is not recognized for the selected vehicle.',
        ],
    ]);
});

/*
|--------------------------------------------------------------------------
| Incompatible settings
|--------------------------------------------------------------------------
*/

it('identifies existing settings that are incompatible with the new blueprint', function () {
    $configuration = $this->validConfiguration;
    $configuration['settings']['gear'] = 7;

    $analysis = $this->service->analyze(
        $this->validTireIds,
        $this->blueprintSettings,
        $configuration,
    );

    expect($analysis->isCompatible())->toBeFalse()
        ->and($analysis->settings['gear'])->toMatchArray([
            'value' => 7,
            'status' => 'incompatible',
            'errors' => [
                'The value must be between 1 and 6.',
            ],
        ]);
});

/*
|--------------------------------------------------------------------------
| Incompatible tires
|--------------------------------------------------------------------------
*/

it('identifies tires that are incompatible with the selected location', function () {
    $configuration = $this->validConfiguration;
    $configuration['tires']['FrontLeft'] = 'unknown-compound';

    $analysis = $this->service->analyze(
        $this->validTireIds,
        $this->blueprintSettings,
        $configuration,
    );

    expect($analysis->isCompatible())->toBeFalse()
        ->and($analysis->tires['FrontLeft'])->toMatchArray([
            'value' => 'unknown-compound',
            'status' => 'incompatible',
            'errors' => [
                'The tire ID for FrontLeft is not valid for the selected location.',
            ],
        ]);
});

/*
|--------------------------------------------------------------------------
| Combined
|--------------------------------------------------------------------------
*/

it('identifies new and removed settings in the same revision analysis', function () {
    $blueprintSettings = $this->blueprintSettings;

    $blueprintSettings['new_setting'] = [
        'type' => 'boolean',
    ];

    $configuration = $this->validConfiguration;
    $configuration['settings']['removed_setting'] = 'OldValue';

    $analysis = $this->service->analyze(
        $this->validTireIds,
        $blueprintSettings,
        $configuration,
    );

    expect($analysis->isCompatible())->toBeFalse()
        ->and($analysis->settings['new_setting']['status'])->toBe('new')
        ->and($analysis->settings['removed_setting']['status'])->toBe('removed')
        ->and($analysis->settings['abs']['status'])->toBe('compatible')
        ->and($analysis->settings['gear']['status'])->toBe('compatible');
});
