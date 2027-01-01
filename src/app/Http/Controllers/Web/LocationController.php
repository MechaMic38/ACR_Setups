<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Services\Catalog\LocationCatalogService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LocationController extends Controller
{
    public function __construct(
        private readonly LocationCatalogService $locationCatalog,
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        return Inertia::render('public/location-index', []);
    }

    /**
     * Display a listing of the resource for admin.
     */
    public function adminIndex(Request $request): Response
    {
        $data = $request->validate([
            'page' => 'integer|min:1',
            'surface_type' => 'string',
        ]);

        return Inertia::render('admin/location-index', $data);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $location, Request $request): Response
    {
        $data = $request->validate([
            'page' => 'integer|min:1',
            'vehicle_id' => 'string',
        ]);

        return Inertia::render('public/location-show', [
            'location' => $this->locationCatalog->show(
                $location,
                $request,
            ),
            'page' => $data['page'] ?? null,
            'vehicle_id' => $data['vehicle_id'] ?? null,
        ]);
    }
}
