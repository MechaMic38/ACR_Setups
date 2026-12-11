<?php

use App\Enums\SurfaceTypeEnum;
use App\Models\Location;

test('casts surface condition to its enum', function () {
    $location = new Location([
        'surface_type' => SurfaceTypeEnum::TARMAC->value,
    ]);

    expect($location->surface_type)
        ->toBe(SurfaceTypeEnum::TARMAC);
});
