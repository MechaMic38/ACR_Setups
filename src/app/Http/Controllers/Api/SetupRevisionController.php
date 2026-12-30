<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Setups\ReviseSetupRequest;
use App\Http\Resources\SetupResource;
use App\Http\Resources\SetupRevisionAnalysisResource;
use App\Models\Setup;
use App\Services\SetupRevisionAnalysisService;
use App\Services\SetupService;

class SetupRevisionController extends Controller
{
    public function __construct(
        private readonly SetupService $setupService,
        private readonly SetupRevisionAnalysisService $analysisService,
    ) {}

    /**
     * Get the revision analysis for the specified setup.
     */
    public function show(Setup $setup)
    {
        $location = $setup->location;

        // Get the current vehicle blueprint
        $vehicle = $setup->vehicle;
        $blueprint = $vehicle->setupBlueprint;

        // Get setup configuration
        $configuration = $setup->configuration->toArray();

        $analysis = $this->analysisService->analyze(
            validTireIds: $location->tire_compound_ids,
            blueprintSettings: $blueprint->settings,
            configuration: $configuration
        );

        return new SetupRevisionAnalysisResource($analysis);
    }

    public function revise(ReviseSetupRequest $request, Setup $setup)
    {
        $data = $request->validated();

        $configuration = $data['configuration'];
        $data = collect($data)->except('configuration')->toArray();
        $setup = $this->setupService->reviseSetup(
            $setup,
            $data,
            $configuration
        );

        return new SetupResource($setup);
    }
}
