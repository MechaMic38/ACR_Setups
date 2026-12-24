<?php

use App\Models\SetupConfiguration;
use App\Validation\SetupConfigurationValidator;

beforeEach(function () {
    $this->validator = new SetupConfigurationValidator();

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
| General validation
|--------------------------------------------------------------------------
*/

it('accepts a valid configuration', function () {
    $analysis = $this->validator->validate(
        $this->validTireIds,
        $this->blueprintSettings,
        $this->validConfiguration,
    );

    expect($analysis->isValid())->toBeTrue()
        ->and($analysis->tireErrors())->toBe([])
        ->and($analysis->settingErrors())->toBe([]);
});

/*
|--------------------------------------------------------------------------
| Tire validation
|--------------------------------------------------------------------------
*/

it('rejects missing tire configurations', function () {
    $configuration = $this->validConfiguration;
    $configuration['tires'] = [];

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $this->blueprintSettings,
        $configuration,
    );

    $errors = $analysis->tireErrors();

    expect($analysis->isValid())->toBeFalse()
        ->and($errors)->toHaveCount(count(SetupConfiguration::TIRE_POSITIONS));

    foreach (SetupConfiguration::TIRE_POSITIONS as $position) {
        expect($errors[$position])->toContain(
            "Missing tire configuration for: {$position}.",
        );
    }
});

it('rejects tires that are unavailable at the selected location', function () {
    $configuration = $this->validConfiguration;

    foreach (SetupConfiguration::TIRE_POSITIONS as $position) {
        $configuration['tires'][$position] = 'unknown-compound';
    }

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $this->blueprintSettings,
        $configuration,
    );

    $errors = $analysis->tireErrors();

    expect($analysis->isValid())->toBeFalse()
        ->and($errors)->toHaveCount(count(SetupConfiguration::TIRE_POSITIONS));

    foreach (SetupConfiguration::TIRE_POSITIONS as $position) {
        expect($errors[$position])->toContain(
            "The tire ID for {$position} is not valid for the selected location.",
        );
    }
});

/*
|--------------------------------------------------------------------------
| Boolean serrings
|--------------------------------------------------------------------------
*/

it('accepts both boolean values', function () {
    foreach ([true, false] as $value) {
        $configuration = $this->validConfiguration;
        $configuration['settings']['abs'] = $value;

        $analysis = $this->validator->validate(
            $this->validTireIds,
            $this->blueprintSettings,
            $configuration,
        );

        expect($analysis->settingErrors())->not->toHaveKey('abs');
    }
});

it('rejects non-boolean values', function () {
    foreach ([1, 0, 'true', 'false', [], 1.0] as $value) {
        $configuration = $this->validConfiguration;
        $configuration['settings']['abs'] = $value;

        $analysis = $this->validator->validate(
            $this->validTireIds,
            $this->blueprintSettings,
            $configuration,
        );

        expect($analysis->settingErrors()['abs'])->toContain(
            'The value must be a boolean.',
        );
    }
});

/*
|--------------------------------------------------------------------------
| Integer settings
|--------------------------------------------------------------------------
*/

it('accepts integer values at the range boundaries', function () {
    foreach ([1, 6] as $value) {
        $configuration = $this->validConfiguration;
        $configuration['settings']['gear'] = $value;

        $analysis = $this->validator->validate(
            $this->validTireIds,
            $this->blueprintSettings,
            $configuration,
        );

        expect($analysis->settingErrors())->not->toHaveKey('gear');
    }
});

it('rejects integer values outside the allowed range', function () {
    foreach ([0, 7] as $value) {
        $configuration = $this->validConfiguration;
        $configuration['settings']['gear'] = $value;

        $analysis = $this->validator->validate(
            $this->validTireIds,
            $this->blueprintSettings,
            $configuration,
        );

        expect($analysis->settingErrors()['gear'])->toContain(
            'The value must be between 1 and 6.',
        );
    }
});

it('rejects non-integer values', function () {
    foreach ([3.0, '3', true, []] as $value) {
        $configuration = $this->validConfiguration;
        $configuration['settings']['gear'] = $value;

        $analysis = $this->validator->validate(
            $this->validTireIds,
            $this->blueprintSettings,
            $configuration,
        );

        expect($analysis->settingErrors()['gear'])->toContain(
            'The value must be an integer.',
        );
    }
});

/*
|--------------------------------------------------------------------------
| Float settings
|--------------------------------------------------------------------------
*/

it('accepts float and integer values within the allowed range', function () {
    foreach ([-3.0, 3.0, 0, 1.5] as $value) {
        $configuration = $this->validConfiguration;
        $configuration['settings']['camber'] = $value;

        $analysis = $this->validator->validate(
            $this->validTireIds,
            $this->blueprintSettings,
            $configuration,
        );

        expect($analysis->settingErrors())->not->toHaveKey('camber');
    }
});

it('rejects float values outside the allowed range', function () {
    foreach ([-3.1, 3.1] as $value) {
        $configuration = $this->validConfiguration;
        $configuration['settings']['camber'] = $value;

        $analysis = $this->validator->validate(
            $this->validTireIds,
            $this->blueprintSettings,
            $configuration,
        );

        expect($analysis->settingErrors())->toHaveKey('camber');
    }
});

it('rejects non-numeric values for float settings', function () {
    foreach (['1.5', true, [], null] as $value) {
        $configuration = $this->validConfiguration;
        $configuration['settings']['camber'] = $value;

        $analysis = $this->validator->validate(
            $this->validTireIds,
            $this->blueprintSettings,
            $configuration,
        );

        expect($analysis->settingErrors())->toHaveKey('camber');
    }
});

/*
|--------------------------------------------------------------------------
| DB reference settings
|--------------------------------------------------------------------------
*/

it('accepts database reference values from the allowed options', function () {
    $analysis = $this->validator->validate(
        $this->validTireIds,
        $this->blueprintSettings,
        $this->validConfiguration,
    );

    expect($analysis->settingErrors())->not->toHaveKey('compound');
});

it('rejects database reference values outside the allowed options', function () {
    $configuration = $this->validConfiguration;
    $configuration['settings']['compound'] = 'Hard';

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $this->blueprintSettings,
        $configuration,
    );

    expect($analysis->settingErrors()['compound'])->toContain(
        'The value must be one of the allowed options.',
    );
});

it('compares database reference values strictly', function () {
    $blueprintSettings = [
        'option' => [
            'type' => 'database_reference_set',
            'options' => [1, 2],
        ],
    ];

    $configuration = $this->validConfiguration;
    $configuration['settings'] = [
        'option' => '1',
    ];

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $blueprintSettings,
        $configuration,
    );

    expect($analysis->settingErrors()['option'])->toContain(
        'The value must be one of the allowed options.',
    );
});

/*
|--------------------------------------------------------------------------
| DB reference dependencies
|--------------------------------------------------------------------------
*/

it('resolves database reference options using a tire dependency', function () {
    $blueprintSettings = $this->blueprintSettings;

    $blueprintSettings['pad_compound'] = [
        'type' => 'database_reference_set',

        'options' => [
            'TarmacSoft' => [
                'Soft',
                'Medium',
            ],

            'GravelSoft' => [
                'Hard',
            ],
        ],

        'depends_on' => [
            [
                'source' => 'tire',
                'position' => 'FrontLeft',
            ],
        ],
    ];

    $configuration = $this->validConfiguration;
    $configuration['settings']['pad_compound'] = 'Soft';

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $blueprintSettings,
        $configuration,
    );

    expect($analysis->settingErrors())->not->toHaveKey('pad_compound');
});

it('rejects database reference values that do not match the selected tire', function () {
    $blueprintSettings = $this->blueprintSettings;

    $blueprintSettings['pad_compound'] = [
        'type' => 'database_reference_set',

        'options' => [
            'TarmacSoft' => ['Soft', 'Medium'],
            'GravelSoft' => ['Hard'],
        ],

        'depends_on' => [
            [
                'source' => 'tire',
                'position' => 'FrontLeft',
            ],
        ],
    ];

    $configuration = $this->validConfiguration;
    $configuration['settings']['pad_compound'] = 'Soft';
    $configuration['tires']['FrontLeft'] = 'GravelSoft';

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $blueprintSettings,
        $configuration,
    );

    expect($analysis->settingErrors()['pad_compound'])->toContain(
        'The value must be one of the allowed options.',
    );
});

it('uses wildcard options when no exact dependency match exists', function () {
    $blueprintSettings = $this->blueprintSettings;

    $blueprintSettings['pad_compound'] = [
        'type' => 'database_reference_set',

        'options' => [
            'TarmacSoft' => ['Soft'],
            '*' => ['Universal'],
        ],

        'depends_on' => [
            [
                'source' => 'tire',
                'position' => 'FrontLeft',
            ],
        ],
    ];

    $configuration = $this->validConfiguration;
    $configuration['tires']['FrontLeft'] = 'GravelSoft';
    $configuration['settings']['pad_compound'] = 'Universal';

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $blueprintSettings,
        $configuration,
    );

    expect($analysis->settingErrors())->not->toHaveKey('pad_compound');
});

it('resolves database reference options using a setting dependency', function () {
    $blueprintSettings = $this->blueprintSettings;

    $blueprintSettings['driving_mode'] = [
        'type' => 'database_reference_set',
        'options' => ['Road', 'Rally'],
    ];

    $blueprintSettings['brake_setting'] = [
        'type' => 'database_reference_set',

        'options' => [
            'Road' => ['Standard'],
            'Rally' => ['Rally'],
        ],

        'depends_on' => [
            [
                'source' => 'setting',
                'key' => 'driving_mode',
            ],
        ],
    ];

    $configuration = $this->validConfiguration;

    $configuration['settings']['driving_mode'] = 'Rally';
    $configuration['settings']['brake_setting'] = 'Rally';

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $blueprintSettings,
        $configuration,
    );

    expect($analysis->settingErrors())->not->toHaveKey('driving_mode')
        ->and($analysis->settingErrors())->not->toHaveKey('brake_setting');
});

it('does not report dependent setting errors when a dependency is missing', function () {
    $blueprintSettings = $this->blueprintSettings;

    $blueprintSettings['driving_mode'] = [
        'type' => 'database_reference_set',
        'options' => ['Road', 'Rally'],
    ];

    $blueprintSettings['brake_setting'] = [
        'type' => 'database_reference_set',

        'options' => [
            'Road' => ['Standard'],
            'Rally' => ['Rally'],
        ],

        'depends_on' => [
            [
                'source' => 'setting',
                'key' => 'driving_mode',
            ],
        ],
    ];

    $configuration = $this->validConfiguration;
    $configuration['settings']['brake_setting'] = 'Standard';

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $blueprintSettings,
        $configuration,
    );

    $errors = $analysis->settingErrors();

    expect($errors)->toHaveKey('driving_mode')
        ->and($errors['driving_mode'])->toContain('This field is required.')
        ->and($errors)->not->toHaveKey('brake_setting');
});

/*
|--------------------------------------------------------------------------
| Missing and unknown settings
|--------------------------------------------------------------------------
*/

it('rejects missing required settings', function () {
    $configuration = $this->validConfiguration;
    unset($configuration['settings']['gear']);

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $this->blueprintSettings,
        $configuration,
    );

    expect($analysis->settingErrors()['gear'])->toContain(
        'This field is required.',
    );
});

it('rejects settings that are not defined by the blueprint', function () {
    $configuration = $this->validConfiguration;
    $configuration['settings']['unknown_setting'] = 123;

    $analysis = $this->validator->validate(
        $this->validTireIds,
        $this->blueprintSettings,
        $configuration,
    );

    expect($analysis->settingErrors()['unknown_setting'])->toContain(
        'This setting is not recognized for the selected vehicle.',
    );
});

/*
|--------------------------------------------------------------------------
| Unknown setting types
|--------------------------------------------------------------------------
*/

it('throws an exception for unknown setting types', function () {
    $blueprintSettings = [
        'unknown' => [
            'type' => 'unsupported_type',
        ],
    ];

    $configuration = $this->validConfiguration;
    $configuration['settings']['unknown'] = 'value';

    expect(fn () => $this->validator->validate(
        $this->validTireIds,
        $blueprintSettings,
        $configuration,
    ))->toThrow(
        Exception::class,
        'Unknown setting type: unsupported_type for setting: unknown',
    );
});
