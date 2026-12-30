<?php

namespace App\Validation;

use App\Models\Location;
use App\Models\Vehicle;
use Illuminate\Validation\Validator;

class ValidateSetupConfiguration
{
    /**
     * @param  Location  $location  The location for the setup.
     * @param  Vehicle  $vehicle  The vehicle for the setup.
     * @param  SetupConfigurationValidator  $configurationValidator  The validator instance.
     */
    public function __construct(
        protected Location $location,
        protected Vehicle $vehicle,
        protected SetupConfigurationValidator $configurationValidator,
    ) {}

    public function __invoke(Validator $validator): void
    {
        if ($validator->errors()->isNotEmpty()) {
            return;
        }

        $data = $validator->validated();

        $blueprint = $this->vehicle->setupBlueprint;

        if (! $blueprint) {
            $validator->errors()->add(
                'configuration',
                'The selected vehicle has no setup blueprint.',
            );

            return;
        }

        $analysis = $this->configurationValidator->validate(
            $this->location->tire_compound_ids,
            $blueprint->settings,
            $data['configuration'],
        );

        foreach ($analysis->tireErrors() as $position => $messages) {
            foreach ($messages as $message) {
                $validator->errors()->add("tires.{$position}", $message);
            }
        }

        foreach ($analysis->settingErrors() as $setting => $messages) {
            foreach ($messages as $message) {
                $validator->errors()->add($setting, $message);
            }
        }
    }
}
