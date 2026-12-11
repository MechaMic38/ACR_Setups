<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SetupPresetsResource;
use App\Models\SetupPreset;
use App\Models\Vehicle;

class SetupPresetsController extends Controller
{
    /**
     * Get the blueprint for the specified vehicle.
     */
    public function show(SetupPreset $setupBlueprint)
    {
        return new SetupPresetsResource($setupBlueprint);
    }

    /**
     * Get the blueprint for the specified vehicle.
     */
    public function vehicleShow(Vehicle $vehicle)
    {
        if (is_null($vehicle->setupPreset)) {
            return response()->json(['error' => 'Setup presets not found.'], 404);
        }

        return new SetupPresetsResource($vehicle->setupPreset);
    }
}
