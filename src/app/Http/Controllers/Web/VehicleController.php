<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Resources\VehicleResource;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VehicleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        return Inertia::render('public/vehicle-index', []);
    }

    /**
     * Display a listing of the resource for admin.
     */
    public function adminIndex(Request $request): Response
    {
        $data = $request->validate([
            'page' => 'integer|min:1',
            'category_id' => 'string',
            'manufacturer_id' => 'string',
        ]);

        return Inertia::render('admin/vehicle-index', $data);
    }

    /**
     * Display the specified resource.
     */
    public function show(Vehicle $vehicle, Request $request)
    {
        $data = $request->validate([
            'page' => 'integer|min:1',
            'location_id' => 'string',
        ]);

        $vehicle->load(['category', 'manufacturer']);

        return Inertia::render('public/vehicle-show', [
            'vehicle' => new VehicleResource($vehicle),
            'page' => $data['page'] ?? null,
            'location_id' => $data['location_id'] ?? null,
        ]);
    }
}
