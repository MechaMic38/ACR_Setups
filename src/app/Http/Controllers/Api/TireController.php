<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tire;
use App\Http\Resources\TireResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class TireController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): ResourceCollection
    {
        $tires = Tire::query()
            // Filter by type (exact match)
            ->when($request->type, function ($query, $type) {
                $query->where('type', $type);
            })
            ->get();

        return TireResource::collection($tires);
    }

    /**
     * Display the specified resource.
     */
    public function show(Tire $tire)
    {
        return new TireResource($tire);
    }
}
