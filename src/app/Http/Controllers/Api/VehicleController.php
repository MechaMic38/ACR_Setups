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
        $validated = $request->validate([
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'name' => ['sometimes', 'string', 'max:100'],
            'category_id' => ['sometimes', 'string'],
            'manufacturer_id' => ['sometimes', 'string'],
        ]);

        $paginate = $request->boolean('paginate', true);

        $vehicles = Vehicle::query()
            ->with(['category', 'manufacturer'])
            ->when(
                $validated['name'] ?? null,
                fn ($query, $name) => $query->whereLike(
                    'name',
                    "%{$name}%"
                )
            )
            ->when(
                $validated['category_id'] ?? null,
                fn ($query, $categoryId) => $query->where(
                    'category_id',
                    $categoryId
                )
            )
            ->when(
                $validated['manufacturer_id'] ?? null,
                fn ($query, $manufacturerId) => $query->where(
                    'manufacturer_id',
                    $manufacturerId
                )
            );

        $vehicles = $paginate
            ? $vehicles->paginate($validated['per_page'] ?? 15)
            : $vehicles->get();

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
