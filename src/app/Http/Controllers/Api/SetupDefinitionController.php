<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SetupDefinitionResource;
use App\Models\SetupDefinition;
use App\Services\GameVersionService;
use Illuminate\Http\Request;

class SetupDefinitionController extends Controller
{
    /**
     * Display the specified resource.
     */
    public function show(SetupDefinition $setupDefinition)
    {
        return new SetupDefinitionResource($setupDefinition);
    }

    /**
     * Get the current game version's setup definition.
     */
    public function current(Request $request, GameVersionService $gameVersionService)
    {
        $version = $gameVersionService->getCurrent();
        $definition = SetupDefinition::findOrFail($version->setup_definition_id);

        return new SetupDefinitionResource($definition);
    }
}
