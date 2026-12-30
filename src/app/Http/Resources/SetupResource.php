<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SetupResource extends JsonResource
{
    public static $wrap = false;

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        // echo "SetupResource toArray called\n"; // Debugging line

        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'surfaceCondition' => $this->surface_condition,
            'createdAt' => Carbon::parse($this->created_at)->toDateTimeLocalString(),
            'user' => $this->whenLoaded('user', function () {
                return new UserResource($this->user);
            }),
            'location' => $this->whenLoaded('location', function () {
                return new LocationResource($this->location);
            }),
            'vehicle' => $this->whenLoaded('vehicle', function () {
                return new VehicleResource($this->vehicle);
            }),
            'configuration' => $this->whenLoaded('configuration', function () {
                return new SetupConfigurationResource($this->configuration);
            }),
            'game_version' => $this->whenLoaded('gameVersion', function () {
                return new GameVersionResource($this->gameVersion);
            }),
            'blueprint_id' => $this->blueprint_id,
            'permissions' => [
                'update' => $request->user() ? $request->user()->can('update', $this->resource) : false,
                'delete' => $request->user() ? $request->user()->can('delete', $this->resource) : false,
            ],
            $this->mergeWhen($request->user() && $request->user()->can('update', $this->resource), [
                'needsRevision' => $this->needs_revision,
            ]),
        ];
    }
}
