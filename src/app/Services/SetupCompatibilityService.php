<?php

namespace App\Services;

use App\Data\SetupCompatibilityResult;
use App\Models\Setup;
use App\Models\SetupBlueprint;
use App\Validation\SetupConfigurationValidator;

class SetupCompatibilityService extends Service
{
    public function __construct(
        private readonly SetupConfigurationValidator $configurationValidator,
    ) {}

    /**
     * Assess whether an existing setup configuration is valid
     * under a new setup blueprint.
     *
     * @param Setup $setup The setup that has to be checked for compatibility.
     * @param SetupBlueprint $newBlueprint The blueprint against which to check for compatibility.
     *
     * @return SetupCompatibilityResult The result of the compatibility assessment.
     */
    public function assess(
        Setup $setup,
        SetupBlueprint $newBlueprint,
    ): SetupCompatibilityResult {
        // The new blueprint must belong to the same vehicle.
        if ((string) $setup->vehicle_id !== (string) $newBlueprint->vehicle_id) {
            return new SetupCompatibilityResult([
                'The new blueprint belongs to a different vehicle.',
            ]);
        }

        // Load the data needed for the assessment.
        $setup->loadMissing(['location', 'configuration']);

        if (! $setup->location) {
            return new SetupCompatibilityResult([
                'The setup location could not be found.',
            ]);
        }

        if (! $setup->configuration) {
            return new SetupCompatibilityResult([
                'The setup configuration could not be found.',
            ]);
        }

        $configuration = [
            'tires' => $setup->configuration->tires ?? [],
            'settings' => $setup->configuration->settings ?? [],
        ];

        // Validate the existing configuration against the new blueprint.
        $analysis = $this->configurationValidator->validate(
            $setup->location->tire_compound_ids,
            $newBlueprint->settings,
            $configuration,
        );

        $reasons = [];

        foreach ($analysis->tireErrors() as $position => $messages) {
            foreach ($messages as $message) {
                $reasons[] = "tires.{$position}: {$message}";
            }
        }

        foreach ($analysis->settingErrors() as $setting => $messages) {
            foreach ($messages as $message) {
                $reasons[] = "{$setting}: {$message}";
            }
        }

        return new SetupCompatibilityResult($reasons);
    }
}
