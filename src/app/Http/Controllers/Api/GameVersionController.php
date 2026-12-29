<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\GameVersionResource;
use App\Models\GameVersion;
use App\Services\GameVersionService;
use Illuminate\Http\Request;

class GameVersionController extends Controller
{
    /**
     * Display the specified resource.
     */
    public function show(GameVersion $gameVersion)
    {
        return new GameVersionResource($gameVersion);
    }

    /**
     * Get the current game version
     */
    public function current(Request $request, GameVersionService $gameVersionService)
    {
        $version = $gameVersionService->getCurrent();

        return new GameVersionResource($version);
    }
}
