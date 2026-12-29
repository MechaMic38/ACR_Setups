<?php

namespace App\Http\Resources;

use App\Models\Tire;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class LocationResource extends JsonResource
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
            'name' => $this->name,
            'description' => $this->description,
            'surfaceType' => $this->surface_type,
            'presetSurfaceType' => $this->preset_surface_type,
            'tireCompoundIds' => $this->tire_compound_ids,

            // Tires
            'tires' => $this->when(
                $request->boolean('with_tires'),
                fn () => TireResource::collection(
                    Tire::whereIn(
                        '_id',
                        $this->tire_compound_ids
                    )->get()
                )
            ),

            'imgBannerPath' => Storage::disk('public')->url($this->img_banner_path),
            'imgBgPath' => Storage::disk('public')->url($this->img_bg_path),
        ];
    }
}
