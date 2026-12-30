<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\SetupLimitReachedException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Setups\StoreSetupRequest;
use App\Http\Requests\Setups\UpdateSetupRequest;
use App\Http\Resources\SetupResource;
use App\Models\Setup;
use App\Services\SetupService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class SetupController extends Controller
{
    public function __construct(
        private readonly SetupService $setupService,
    ) {}

    /**
     * Retrieves all public setups, allowing to filter by user, location and vehicle.
     */
    public function index(Request $request): ResourceCollection
    {
        $perPage = $request->input('per_page', 15);

        $setups = Setup::query()
            ->publiclyVisible()
            ->with(['user', 'location', 'vehicle', 'vehicle.category', 'vehicle.manufacturer'])
            // Filter by user_id (exact match)
            ->when($request->user_id, function ($query, $userId) {
                $query->where('user_id', $userId);
            })
            // Filter by location_id (exact match)
            ->when($request->location_id, function ($query, $locationId) {
                $query->where('location_id', $locationId);
            })
            // Filter by vehicle_id (exact match)
            ->when($request->vehicle_id, function ($query, $vehicleId) {
                $query->where('vehicle_id', $vehicleId);
            })
            // Filter by surface condition (exact match)
            ->when($request->surface_condition, function ($query, $surfaceCondition) {
                $query->where('surface_condition', $surfaceCondition);
            })
            // Filter by title
            ->when($request->title, function ($query, $title) {
                $query->whereLike('title', "%{$title}%");
            })
            ->latest()
            ->paginate($perPage);

        return SetupResource::collection($setups);
    }

    /**
     * Retrieves all setups belonging to the currently authenticated user.
     */
    public function profileIndex(Request $request): ResourceCollection
    {
        $perPage = $request->integer('per_page', 15);

        $setups = $request->user()
            ->setups()
            ->with([
                'user',
                'location',
                'vehicle',
                'vehicle.category',
                'vehicle.manufacturer',
            ])
            // Filter by needs_revision (exact match)
            ->when($request->has('needs_revision'), function ($query) use ($request) {
                $query->where(
                    'needs_revision',
                    $request->boolean('needs_revision')
                );
            })
            // Filter by location_id (exact match)
            ->when($request->location_id, function ($query, $locationId) {
                $query->where('location_id', $locationId);
            })
            // Filter by vehicle_id (exact match)
            ->when($request->vehicle_id, function ($query, $vehicleId) {
                $query->where('vehicle_id', $vehicleId);
            })
            // Filter by surface_condition (exact match)
            ->when($request->surface_condition, function ($query, $surfaceCondition) {
                $query->where('surface_condition', $surfaceCondition);
            })
            // Filter by title
            ->when($request->title, function ($query, $title) {
                $query->whereLike('title', "%{$title}%");
            })
            ->latest()
            ->paginate($perPage);

        return SetupResource::collection($setups);
    }

    public function store(StoreSetupRequest $request)
    {
        $data = $request->validated();

        $configuration = $data['configuration'];
        $data = collect($data)->except('configuration')->toArray();

        try {
            $setup = $this->setupService->createSetup(
                $data,
                $configuration,
                $request->user()
            );
        } catch (SetupLimitReachedException) {
            throw ValidationException::withMessages([
                'setups' => 'You have reached the maximum number of setups allowed.',
            ]);
        }

        return new SetupResource($setup);
    }

    /**
     * Display the specified resource.
     */
    public function show(Setup $setup)
    {
        $setup->load(['user', 'location', 'vehicle', 'configuration', 'gameVersion']);

        return new SetupResource($setup);
    }

    public function update(UpdateSetupRequest $request, Setup $setup)
    {
        $data = $request->validated();

        $setup = $this->setupService->updateSetup(
            $setup,
            $data,
        );

        return new SetupResource($setup);
    }

    public function destroy(Setup $setup)
    {
        Gate::authorize('delete', $setup);

        $this->setupService->deleteSetup($setup);

        return response()->noContent();
    }
}
