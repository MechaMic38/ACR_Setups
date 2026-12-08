<?php

namespace App\Validation;

use App\Models\Location;
use App\Models\SetupBlueprint;
use App\Models\SetupConfiguration;
use App\Models\Vehicle;
use Illuminate\Validation\Validator;

class ValidateSetupConfiguration
{
    protected Location $location;
    protected Vehicle $vehicle;

    public function __construct(Location $location, Vehicle $vehicle)
    {
        $this->location = $location;
        $this->vehicle = $vehicle;
    }

    public function __invoke(Validator $validator)
    {
        if ($validator->errors()->isNotEmpty()) {
            return;
        }

        $data = $validator->validated();

        $blueprint = $this->vehicle->setupBlueprint;

        $this->validateTires($validator, $data['configuration']['tires']);
        $this->validateSettings(
            $validator,
            $blueprint,
            $data['configuration']['settings'],
            $data['configuration']['tires']
        );
    }

    /**
     * Checks if the provided tires are valid for the given location and vehicle.
     *
     * @param Validator $validator The validator instance.
     * @param array $tires The tire configuration to validate.
     */
    private function validateTires(Validator $validator, array $tires)
    {
        $validTireIds = $this->location->tire_compound_ids;

        // Check if all four tires are provided
        foreach (SetupConfiguration::TIRE_POSITIONS as $tire) {
            if (!isset($tires[$tire])) {
                $validator->errors()->add('configuration.tires', "Missing tire configuration for: $tire.");
                continue;
            }

            if (!in_array($tires[$tire], $validTireIds)) {
                $validator->errors()->add('configuration.tires', "The tire ID for $tire is not valid for the selected location.");
            }
        }
    }

    /**
     * Validates the provided settings against the vehicle's setup blueprint.
     *
     * @param Validator $validator The validator instance.
     * @param SetupBlueprint $blueprint The vehicle's setup blueprint.
     * @param array $settings The settings configuration to validate.
     * @param array $tires The tire configuration to validate.
     */
    private function validateSettings(Validator $validator, SetupBlueprint $blueprint, array $settings, array $tires)
    {
        // Check if all required settings are provided
        foreach ($blueprint->settings as $setting => $rules) {
            if (!isset($settings[$setting])) {
                $validator->errors()->add($setting, "This field is required.");
                continue;
            }

            // Check setting based on type
            switch ($rules['type']) {
                case 'boolean':
                    $this->validateBooleanSetting(
                        $validator,
                        $setting,
                        $settings[$setting]
                    );
                    break;

                case 'integer':
                    $this->validateIntegerSetting(
                        $validator,
                        $setting,
                        $rules['range'],
                        $settings[$setting]
                    );
                    break;

                case 'float':
                    $this->validateFloatSetting(
                        $validator,
                        $setting,
                        $rules['range'],
                        $settings[$setting]
                    );
                    break;

                case 'database_reference_set':
                    $this->validateDatabaseReferenceSetting(
                        $validator,
                        $setting,
                        $rules,
                        $settings[$setting],
                        $settings,
                        $tires
                    );
                    break;

                default:
                    throw new \Exception("Unknown setting type: {$rules['type']} for setting: $setting");
            }
        }

        // Check for any extra settings that are not defined in the blueprint
        foreach ($settings as $setting => $value) {
            if (!array_key_exists($setting, $blueprint->settings)) {
                $validator->errors()->add($setting, "This setting is not recognized for the selected vehicle.");
            }
        }
    }

    /**
     * Validates a boolean setting.
     *
     * @param Validator $validator The validator instance.
     * @param string $setting The name of the setting.
     * @param mixed $value The value of the setting to validate.
     */
    private function validateBooleanSetting(
        Validator $validator,
        string $setting,
        mixed $value
    ) {
        if (!is_bool($value)) {
            $validator->errors()->add($setting, "The value must be a boolean.");
        }
    }

    /**
     * Validates an integer setting.
     *
     * @param Validator $validator The validator instance.
     * @param string $setting The name of the setting.
     * @param array $range The allowed range for the integer value (e.g., ['min' => 0, 'max' => 100]).
     * @param mixed $value The value of the setting to validate.
     */
    private function validateIntegerSetting(
        Validator $validator,
        string $setting,
        array $range,
        mixed $value
    ) {
        if (!is_int($value)) {
            $validator->errors()->add($setting, "The value must be an integer.");
            return;
        }

        if ($value < $range['min'] || $value > $range['max']) {
            $validator->errors()->add($setting, "The value must be between {$range['min']} and {$range['max']}.");
        }
    }

    /**
     * Validates a float setting.
     *
     * @param Validator $validator The validator instance.
     * @param string $setting The name of the setting.
     * @param array $range The allowed range for the float value (e.g., ['min' => 0.0, 'max' => 100.0]).
     * @param mixed $value The value of the setting to validate.
     */
    private function validateFloatSetting(
        Validator $validator,
        string $setting,
        array $range,
        mixed $value
    ) {
        if (!is_float($value) && !is_integer($value)) {
            $validator->errors()->add($setting, "The value must be a float or integer.");
            return;
        }

        if ($value < $range['min'] || $value > $range['max']) {
            $validator->errors()->add($setting, "The value must be between {$range['min']} and {$range['max']}.");
        }
    }

    /**
     * Validates a setting that references a database set of options.
     *
     * @param Validator $validator The validator instance.
     * @param string $setting The name of the setting.
     * @param array $rules The rules associated with the setting.
     * @param mixed $value The value of the setting to validate.
     * @param array $settings The entire settings array for context (if needed).
     * @param array $tires The entire tires array for context (if needed).
     */
    private function validateDatabaseReferenceSetting(
        Validator $validator,
        string $setting,
        array $rules,
        mixed $value,
        array $settings,
        array $tires,
    ) {
        $options = $this->resolveOptions($rules, $settings, $tires);

        if ($options === null) {
            // A dependency is missing or invalid; that error is reported on its own setting.
            return;
        }

        if (!in_array($value, $options, true)) {
            $validator->errors()->add($setting, "The value must be one of the allowed options.");
        }
    }

    /**
     * Resolves the options for a setting based on its rules and the current context.
     *
     * @param array $rules The rules associated with the setting.
     * @param array $settings The entire settings array for context (if needed).
     * @param array $tires The entire tires array for context (if needed).
     *
     * @return array|null The resolved options, or null if the options cannot be resolved.
     */
    private function resolveOptions(array $rules, array $settings, array $tires): ?array
    {
        $node = $rules['options'];

        foreach ($rules['depends_on'] ?? [] as $dependency) {
            $key = match ($dependency['source']) {
                'tire' => $tires[$dependency['position']] ?? null,
                'setting' => $settings[$dependency['key']] ?? null,
            };

            if ($key === null) {
                return null;
            }

            // Specific key wins over wildcard
            if (is_array($node) && array_key_exists($key, $node)) {
                $node = $node[$key];
            } elseif (is_array($node) && array_key_exists('*', $node)) {
                $node = $node['*'];
            } else {
                return null;
            }
        }

        return is_array($node) ? $node : null;
    }
}
