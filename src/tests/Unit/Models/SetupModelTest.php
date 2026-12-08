<?php

use App\Enums\SurfaceConditionEnum;
use App\Models\Setup;

test('has the correct default attributes', function () {
    $setup = new Setup();

    expect($setup->needs_revision)->toBeFalse();
});

test('casts surface condition to its enum', function () {
    $setup = new Setup([
        'surface_condition' => SurfaceConditionEnum::DRY->value,
    ]);

    expect($setup->surface_condition)
        ->toBe(SurfaceConditionEnum::DRY);
});
