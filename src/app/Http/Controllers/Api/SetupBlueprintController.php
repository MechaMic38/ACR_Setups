<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SetupBlueprintResource;
use App\Models\SetupBlueprint;
use App\Models\Vehicle;

class SetupBlueprintController extends Controller
{
    /**
     * Get the blueprint for the specified vehicle.
     */
    public function show(SetupBlueprint $setupBlueprint)
    {
        return new SetupBlueprintResource($setupBlueprint);
    }

    /**
     * Get the blueprint for the specified vehicle.
     */
    public function vehicleShow(Vehicle $vehicle)
    {
        if (is_null($vehicle->setupBlueprint)) {
            return response()->json(['error' => 'Setup blueprint not found.'], 404);
        }

        return new SetupBlueprintResource($vehicle->setupBlueprint);
    }
}
