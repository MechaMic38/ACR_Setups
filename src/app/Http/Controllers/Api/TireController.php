<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TireResource;
use App\Models\Tire;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class TireController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): ResourceCollection
    {
        $validated = $request->validate([
            'type' => ['sometimes', 'string'],
            'ids' => ['sometimes', 'array', 'max:100'],
            'ids.*' => ['required', 'string', 'distinct'],
        ]);

        $tires = Tire::query()
            ->when(
                array_key_exists('ids', $validated),
                fn ($query) => $query->whereIn('_id', $validated['ids'])
            )
            ->when(
                $validated['type'] ?? null,
                fn ($query, $type) => $query->where('type', $type)
            )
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
