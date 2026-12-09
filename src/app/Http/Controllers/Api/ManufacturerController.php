<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ManufacturerResource;
use App\Models\Manufacturer;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class ManufacturerController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): ResourceCollection
    {
        $validated = $request->validate([
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'name' => ['sometimes', 'string', 'max:100'],
        ]);

        $manufacturers = Manufacturer::query()
            // Filter by name (case-insensitive partial match)
            ->when(
                $validated['name'] ?? null,
                fn ($query, $name) => $query->whereLike(
                    'name',
                    "%{$name}%"
                )
            )
            ->paginate($validated['per_page'] ?? 15);

        return ManufacturerResource::collection($manufacturers);
    }

    /**
     * Display the specified resource.
     */
    public function show(Manufacturer $manufacturer)
    {
        return new ManufacturerResource($manufacturer);
    }
}
