<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LocationResource;
use App\Models\Location;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class LocationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): ResourceCollection
    {
        $perPage = $request->input('per_page', 15);
        $paginate = $request->input('paginate', true);

        $locations = Location::query()
            // Filter by name (case-insensitive partial match)
            ->when($request->name, function ($query, $name) {
                $query->where('name', 'like', '%' . $name . '%');
            })
            // Filter by surface type (exact match)
            ->when($request->surface_type, function ($query, $surfaceType) {
                $query->where('surface_type', $surfaceType);
            });

        // If paginate is true, apply pagination
        if ($paginate) {
            $locations = $locations->paginate($perPage);
        } else {
            $locations = $locations->get();
        }

        return LocationResource::collection($locations);
    }

    /**
     * Display the specified resource.
     */
    public function show(Location $location, Request $request)
    {
        $request->validate([
            'with_tires' => ['sometimes', 'boolean']
        ]);

        return new LocationResource($location);
    }
}
