<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SetupBlueprintResource;
use App\Models\SetupBlueprint;

class SetupBlueprintController extends Controller
{
    /**
     * Get the blueprint for the specified vehicle.
     */
    public function show(SetupBlueprint $setupBlueprint)
    {
        return new SetupBlueprintResource($setupBlueprint);
    }
}
