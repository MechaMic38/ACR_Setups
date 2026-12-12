<?php

use App\Services\GameVersionImportValidator;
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

it('accepts a valid game drop', function () {
    $drop = GameDrop::make()->withImages();
    $base = $drop->write();

    $result = app(GameVersionImportValidator::class)->validate(
        validationData($drop),
        $base,
    );

    expect($result->isValid())->toBeTrue()
        ->and($result->errors)->toBeEmpty()
        ->and($result->warnings)->toBeEmpty();
});

it('rejects vehicles referencing an unknown manufacturer', function () {
    $drop = GameDrop::make();

    $vehicleId = $drop->vehicles[0]['_id'];
    $drop->vehicles[0]['manufacturer_id'] = 'Nobody';

    $result = app(GameVersionImportValidator::class)->validate(
        validationData($drop),
        $drop->write(),
    );

    expect($result->errors)->toContain(
        "Vehicle {$vehicleId}: unknown manufacturer Nobody"
    );
});

it('warns when a vehicle has no preset for an available surface', function () {
    $drop = GameDrop::make();
    $vehicleId = $drop->vehicles[0]['_id'];

    $drop->presets[$vehicleId]['presets'] = [];

    $result = app(GameVersionImportValidator::class)->validate(
        validationData($drop),
        $drop->write(),
    );

    expect($result->warnings)->toContain(
        "Presets of {$vehicleId}: no preset for surface 'Tarmac'"
    );
});
