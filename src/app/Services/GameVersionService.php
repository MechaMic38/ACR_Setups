<?php

namespace App\Services;

use App\Models\GameVersion;

class GameVersionService extends Service
{
    /**
     * Retrieves the current game version.
     *
     * @return \App\Models\GameVersion The current game version.
     */
    public function getCurrent(): GameVersion
    {
        return GameVersion::where('is_current', true)->firstOrFail();
    }
}
