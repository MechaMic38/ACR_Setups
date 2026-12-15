<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SetupRevisionAnalysisResource extends JsonResource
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
            'tires' => $this->tires,
            'settings' => $this->settings,
            'compatible' => $this->isCompatible(),
            'reasons' => $this->reasons(),
        ];
    }
}
