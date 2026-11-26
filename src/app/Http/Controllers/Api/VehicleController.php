<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\VehicleResource;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class VehicleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): ResourceCollection
    {
        $perPage = $request->input('per_page', 15);
        $paginate = $request->input('paginate', true);

        $vehicles = Vehicle::query()
            ->with(['category', 'manufacturer'])
            // Filter by name (case-insensitive partial match)
            ->when($request->name, function ($query, $name) {
                $query->where('name', 'like', '%' . $name . '%');
            })
            // Filter by category_id (exact match)
            ->when($request->category_id, function ($query, $categoryId) {
                $query->where('category_id', $categoryId);
            })
            // Filter by manufacturer_id (exact match)
            ->when($request->manufacturer_id, function ($query, $manufacturerId) {
                $query->where('manufacturer_id', $manufacturerId);
            });

        // If paginate is true, apply pagination
        if ($paginate) {
            $vehicles = $vehicles->paginate($perPage);
        } else {
            $vehicles = $vehicles->get();
        }

        return VehicleResource::collection($vehicles);
    }

    /**
     * Display the specified resource.
     */
    public function show(Vehicle $vehicle)
    {
        $vehicle->load(['category', 'manufacturer']);
        return new VehicleResource($vehicle);
    }
}
