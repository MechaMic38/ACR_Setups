<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Setups\UpdateSetupConfigurationRequest;
use App\Http\Resources\SetupConfigurationResource;
use App\Http\Resources\SetupResource;
use App\Models\Setup;
use App\Services\SetupService;

class SetupConfigurationController extends Controller
{
    public function __construct(
        private readonly SetupService $setupService,
    ) {}

    /**
     * Get the configuration for the specified setup.
     */
    public function show(Setup $setup)
    {
        if (is_null($setup->configuration)) {
            return response()->json(['error' => 'Setup configuration not found.'], 404);
        }

        return new SetupConfigurationResource($setup->configuration);
    }

    public function update(UpdateSetupConfigurationRequest $request, Setup $setup)
    {
        $data = $request->validated();

        $configuration = $data['configuration'];
        $setup = $this->setupService->updateConfiguration(
            $setup,
            $configuration
        );

        return new SetupResource($setup);
    }
}
