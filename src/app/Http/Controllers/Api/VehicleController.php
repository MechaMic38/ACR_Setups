<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Catalog\VehicleCatalogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VehicleController extends Controller
{
    public function __construct(
        private readonly VehicleCatalogService $vehicleCatalog,
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'name' => ['sometimes', 'string', 'max:100'],
            'category_id' => ['sometimes', 'string'],
            'manufacturer_id' => ['sometimes', 'string'],
            'paginate' => ['sometimes', 'boolean'],
        ]);

        $data = $this->vehicleCatalog->index(
            $validated,
            $request->boolean('paginate', true),
            $validated['per_page'] ?? 15,
            $request,
        );

        return response()->json($data);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $vehicle, Request $request): JsonResponse
    {
        return response()->json(
            $this->vehicleCatalog->show($vehicle, $request)
        );
    }
}
