<?php

namespace App\Http\Controllers\Api;

use App\Enums\SurfaceTypeEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\LocationResource;
use App\Models\Location;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Illuminate\Validation\Rules\Enum;

class LocationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): ResourceCollection
    {
        $validated = $request->validate([
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'name' => ['sometimes', 'string', 'max:100'],
            'surface_type' => ['sometimes', 'string', new Enum(SurfaceTypeEnum::class)],
        ]);

        $paginate = $request->boolean('paginate', true);

        $locations = Location::query()
            ->when(
                $validated['name'] ?? null,
                fn ($query, $name) => $query->whereLike(
                    'name',
                    "%{$name}%"
                )
            )
            ->when(
                $validated['surface_type'] ?? null,
                fn ($query, $surfaceType) => $query->where(
                    'surface_type',
                    $surfaceType
                )
            );

        $locations = $paginate
            ? $locations->paginate($validated['per_page'] ?? 15)
            : $locations->get();

        return LocationResource::collection($locations);
    }

    /**
     * Display the specified resource.
     */
    public function show(Location $location, Request $request)
    {
        $request->validate([
            'with_tires' => ['sometimes', 'boolean'],
        ]);

        return new LocationResource($location);
    }
}
