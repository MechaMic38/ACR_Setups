<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\GameVersionResource;
use App\Models\GameVersion;
use App\Services\GameVersionService;
use Illuminate\Http\Request;

class GameVersionController extends Controller
{
    public function __construct(
        private readonly GameVersionService $gameVersionService,
    ) {}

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
    public function current(Request $request)
    {
        $version = $this->gameVersionService->getCurrent();

        return new GameVersionResource($version);
    }
}
