<?php

use App\Models\Vehicle;
use Illuminate\Support\Facades\Storage;
use Tests\Support\GameDrop;
use Tests\Support\GameVersionImportTestData;

beforeEach(function () {
    Storage::fake('public');
});

afterEach(fn () => GameDrop::cleanUp());

test('rejects a vehicle that points to an unknown manufacturer', function () {
    $drop = GameDrop::make();
    $drop->vehicles[0]['manufacturer_id'] = 'Nobody';

    GameVersionImportTestData::importDrop($drop->write())->assertFailed();

    expect(Vehicle::count())->toBe(0);
});
