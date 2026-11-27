<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SetupDefinitionResource;
use App\Models\SetupDefinition;

class SetupDefinitionController extends Controller
{
    /**
     * Display the specified resource.
     */
    public function show(SetupDefinition $setupDefinition)
    {
        return new SetupDefinitionResource($setupDefinition);
    }
}
