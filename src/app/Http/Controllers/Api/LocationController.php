<?php

namespace App\Http\Controllers\Api;

use App\Enums\SurfaceTypeEnum;
use App\Http\Controllers\Controller;
use App\Services\Catalog\LocationCatalogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Enum;

class LocationController extends Controller
{
    public function __construct(
        private readonly LocationCatalogService $locationCatalog,
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'name' => ['sometimes', 'string', 'max:100'],
            'surface_type' => ['sometimes', 'string', new Enum(SurfaceTypeEnum::class)],
            'paginate' => ['sometimes', 'boolean'],
        ]);

        $data = $this->locationCatalog->index(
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
    public function show(string $location, Request $request): JsonResponse
    {
        $data = $this->locationCatalog->show(
            $location,
            $request,
        );

        return response()->json($data);
    }
}
