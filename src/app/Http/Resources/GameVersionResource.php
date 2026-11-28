<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GameVersionResource extends JsonResource
{
    public static $wrap = false;

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'number' => $this->number,
            'name' => $this->name,
            'releasedAt' => Carbon::parse($this->released_at)->toDateTimeLocalString(),
            'setupDefinitionId' => $this->setup_definition_id,
            'isCurrent' => $this->is_current,
        ];
    }
}
