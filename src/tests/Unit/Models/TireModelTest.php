<?php

use App\Enums\SurfaceConditionEnum;
use App\Enums\SurfaceTypeEnum;
use App\Models\Tire;

test('casts type and surface to their enums', function () {
    $tire = new Tire([
        'type' => SurfaceTypeEnum::TARMAC->value,
        'surface_conditions' => [
            SurfaceConditionEnum::DRY->value,
            SurfaceConditionEnum::WET->value,
            SurfaceConditionEnum::ICE->value,
        ],
    ]);

    expect($tire->type)->toBe(SurfaceTypeEnum::TARMAC);
    expect($tire->surface_conditions->all())->toEqualCanonicalizing([
        SurfaceConditionEnum::DRY,
        SurfaceConditionEnum::ICE,
        SurfaceConditionEnum::WET,
    ]);
});
