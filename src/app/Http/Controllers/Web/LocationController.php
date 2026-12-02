<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Resources\LocationResource;
use App\Models\Location;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LocationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        return Inertia::render('public/location-index', []);
    }

    /**
     * Display the specified resource.
     */
    public function show(Location $location, Request $request)
    {
        $data = $request->validate([
            'page' => 'integer|min:1',
            'vehicle_id' => 'string'
        ]);

        return Inertia::render('public/location-show', [
            'location' => new LocationResource($location),
            'page' => $data['page'] ?? null,
            'vehicle_id' => $data['vehicle_id'] ?? null
        ]);
    }
}
