<?php

use App\Validation\GameVersionImportValidator;
use Tests\Support\GameDrop;

afterEach(fn () => GameDrop::cleanUp());

function validationData(GameDrop $drop): array
{
    return [
        'definition' => $drop->definition,
        'manufacturers' => $drop->manufacturers,
        'categories' => $drop->categories,
        'tires' => $drop->tires,
        'locations' => $drop->locations,
        'vehicles' => $drop->vehicles,
        'blueprints' => $drop->blueprints,
        'presets' => $drop->presets,
    ];
}

function validateGameDrop(GameDrop $drop)
{
    $base = $drop->write();

    return app(GameVersionImportValidator::class)->validate(
        validationData($drop),
        $base,
    );
}

/*
|--------------------------------------------------------------------------
| Valid data
|--------------------------------------------------------------------------
*/

it('accepts a valid game drop', function () {
    $drop = GameDrop::make()->withImages();

    $result = validateGameDrop($drop);

    expect($result->isValid())->toBeTrue()
        ->and($result->errors)->toBeEmpty()
        ->and($result->warnings)->toBeEmpty();
});

/*
|--------------------------------------------------------------------------
| Entity references
|--------------------------------------------------------------------------
*/

it('rejects vehicles referencing an unknown manufacturer', function () {
    $drop = GameDrop::make();

    $vehicleId = $drop->vehicles[0]['_id'];
    $drop->vehicles[0]['manufacturer_id'] = 'Nobody';

    $result = validateGameDrop($drop);

    expect($result->isValid())->toBeFalse()
        ->and($result->errors)->toContain(
            "Vehicle {$vehicleId}: unknown manufacturer Nobody"
        );
});

it('rejects vehicles referencing an unknown category', function () {
    $drop = GameDrop::make();

    $vehicleId = $drop->vehicles[0]['_id'];
    $drop->vehicles[0]['category_id'] = 'UnknownCategory';

    $result = validateGameDrop($drop);

    expect($result->errors)->toContain(
        "Vehicle {$vehicleId}: unknown category UnknownCategory"
    );
});

it('rejects blueprints referencing a different vehicle', function () {
    $drop = GameDrop::make();

    $vehicleId = $drop->vehicles[0]['_id'];
    $drop->blueprints[$vehicleId]['vehicle_id'] = 'OtherVehicle';

    $result = validateGameDrop($drop);

    expect($result->errors)->toContain(
        "Blueprint of {$vehicleId}: vehicle_id mismatch"
    );
});

it('rejects presets referencing a different vehicle', function () {
    $drop = GameDrop::make();

    $vehicleId = $drop->vehicles[0]['_id'];
    $drop->presets[$vehicleId]['vehicle_id'] = 'OtherVehicle';

    $result = validateGameDrop($drop);

    expect($result->errors)->toContain(
        "Presets of {$vehicleId}: vehicle_id mismatch"
    );
});

it('rejects locations referencing unknown tires', function () {
    $drop = GameDrop::make();

    $locationId = $drop->locations[0]['_id'];
    $drop->locations[0]['tire_compound_ids'][] = 'UnknownTire';

    $result = validateGameDrop($drop);

    expect($result->errors)->toContain(
        "Location {$locationId}: unknown tire UnknownTire"
    );
});

/*
|--------------------------------------------------------------------------
| Definition consistency
|--------------------------------------------------------------------------
*/

it('rejects blueprint settings missing from the setup definition', function () {
    $drop = GameDrop::make();

    $vehicleId = $drop->vehicles[0]['_id'];

    $drop->blueprints[$vehicleId]['settings']['Unknown.Setting'] = [
        'type' => 'float',
        'range' => [
            'min' => 0,
            'max' => 1,
        ],
    ];

    $result = validateGameDrop($drop);

    expect($result->errors)->toContain(
        "Blueprint of {$vehicleId}: setting 'Unknown.Setting' missing from the setup definition"
    );
});

it('rejects presets referencing settings missing from the blueprint', function () {
    $drop = GameDrop::make();

    $vehicleId = $drop->vehicles[0]['_id'];
    $surface = array_key_first($drop->presets[$vehicleId]['presets']);

    $drop->presets[$vehicleId]['presets'][$surface]['Unknown.Setting'] = 1;

    $result = validateGameDrop($drop);

    expect($result->errors)->toContain(
        "Presets of {$vehicleId}/{$surface}: 'Unknown.Setting' is not in the blueprint"
    );
});

it('allows null preset values', function () {
    $drop = GameDrop::make();

    $vehicleId = $drop->vehicles[0]['_id'];
    $surface = array_key_first($drop->presets[$vehicleId]['presets']);
    $setting = array_key_first($drop->presets[$vehicleId]['presets'][$surface]);

    $drop->presets[$vehicleId]['presets'][$surface][$setting] = null;

    $result = validateGameDrop($drop);

    expect($result->errors)->toBeEmpty();
});

it('rejects group trees referencing unknown settings', function () {
    $drop = GameDrop::make();

    $drop->definition['groups'][] = [
        'kind' => 'group',
        'name' => 'Invalid group',
        'children' => [
            [
                'kind' => 'group',
                'name' => 'Nested group',
                'children' => [
                    [
                        'kind' => 'setting',
                        'path' => 'Unknown.Setting',
                    ],
                ],
            ],
        ],
    ];

    $result = validateGameDrop($drop);

    expect($result->errors)->toContain(
        "Group tree references unknown setting 'Unknown.Setting'"
    );
});

it('rejects symmetrical settings referencing unknown settings', function () {
    $drop = GameDrop::make();

    $validSetting = array_key_first($drop->definition['settings']);

    $drop->definition['symmetrical_settings'][] = [
        'a' => 'Unknown.Setting',
        'b' => $validSetting,
    ];

    $result = validateGameDrop($drop);

    expect($result->errors)->toContain(
        "Symmetrical setting 'Unknown.Setting' missing from definition"
    );
});

/*
|--------------------------------------------------------------------------
| Warnings
|--------------------------------------------------------------------------
*/

it('warns when a vehicle has no preset for an available surface', function () {
    $drop = GameDrop::make()->withImages();

    $vehicleId = $drop->vehicles[0]['_id'];
    $surface = $drop->locations[0]['surface_type'];

    $drop->presets[$vehicleId]['presets'] = [];

    $result = validateGameDrop($drop);

    expect($result->isValid())->toBeTrue()
        ->and($result->warnings)->toContain(
            "Presets of {$vehicleId}: no preset for surface '{$surface}'"
        );
});

it('warns when referenced images are missing', function () {
    $drop = GameDrop::make();

    $imagePath = $drop->manufacturers[0]['img_path'];

    $result = validateGameDrop($drop);

    expect($result->isValid())->toBeTrue()
        ->and($result->warnings)->toContain(
            "Missing image (existing one is kept, or img_path = null): {$imagePath}"
        );
});
