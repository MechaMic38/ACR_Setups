<?php

namespace App\Validation;

use App\Models\Location;
use App\Models\SetupBlueprint;
use App\Models\SetupConfiguration;

class SetupConfigurationValidator
{
    /**
     * Validate a configuration against a blueprint and location.
     *
     * Returns an associative array of validation errors, where each key
     * identifies the affected configuration field.
     *
     * @param Location $location The setup location.
     * @param SetupBlueprint $blueprint The blueprint used to create the setup.
     * @param array $configuration The setup configuration to validate.
     *
     * @return array The list of validation errors, if any.
     */
    public function validate(
        Location $location,
        SetupBlueprint $blueprint,
        array $configuration,
    ): array {
        $errors = [];

        $tires = $configuration['tires'] ?? [];
        $settings = $configuration['settings'] ?? [];

        $this->validateTires($errors, $location, $tires);
        $this->validateSettings($errors, $blueprint, $settings, $tires);

        return $errors;
    }

    /**
     * Checks if the provided tires are valid for the given location.
     *
     * @param array &$errors The error list reference.
     * @param Location $location The setup location.
     * @param array $tires The tire configuration to validate.
     */
    private function validateTires(
        array &$errors,
        Location $location,
        array $tires,
    ): void {
        $validTireIds = $location->tire_compound_ids;

        foreach (SetupConfiguration::TIRE_POSITIONS as $position) {
            if (! isset($tires[$position])) {
                $errors['configuration.tires'][] =
                    "Missing tire configuration for: {$position}.";

                continue;
            }

            if (! in_array($tires[$position], $validTireIds)) {
                $errors['configuration.tires'][] =
                    "The tire ID for {$position} is not valid for the selected location.";
            }
        }
    }

    /**
     * Validates the provided settings against the vehicle's setup blueprint.
     *
     * @param array &$errors The error list reference.
     * @param SetupBlueprint $blueprint The vehicle's setup blueprint.
     * @param array $settings The settings configuration to validate.
     * @param array $tires The tire configuration to validate.
     */
    private function validateSettings(
        array &$errors,
        SetupBlueprint $blueprint,
        array $settings,
        array $tires,
    ): void {
        foreach ($blueprint->settings as $setting => $rules) {
            if (! isset($settings[$setting])) {
                $errors[$setting][] = 'This field is required.';
                continue;
            }

            switch ($rules['type']) {
                case 'boolean':
                    $this->validateBooleanSetting(
                        $errors,
                        $setting,
                        $settings[$setting],
                    );
                    break;

                case 'integer':
                    $this->validateIntegerSetting(
                        $errors,
                        $setting,
                        $rules['range'],
                        $settings[$setting],
                    );
                    break;

                case 'float':
                    $this->validateFloatSetting(
                        $errors,
                        $setting,
                        $rules['range'],
                        $settings[$setting],
                    );
                    break;

                case 'database_reference_set':
                    $this->validateDatabaseReferenceSetting(
                        $errors,
                        $setting,
                        $rules,
                        $settings[$setting],
                        $settings,
                        $tires,
                    );
                    break;

                default:
                    throw new \Exception(
                        "Unknown setting type: {$rules['type']} for setting: {$setting}"
                    );
            }
        }

        foreach ($settings as $setting => $value) {
            if (! array_key_exists($setting, $blueprint->settings)) {
                $errors[$setting][] =
                    'This setting is not recognized for the selected vehicle.';
            }
        }
    }

    /**
     * Validates a boolean setting.
     *
     * @param array &$errors The error list reference.
     * @param string $setting The name of the setting.
     * @param mixed $value The value of the setting to validate.
     */
    private function validateBooleanSetting(
        array &$errors,
        string $setting,
        mixed $value,
    ): void {
        if (! is_bool($value)) {
            $errors[$setting][] = 'The value must be a boolean.';
        }
    }

    /**
     * Validates an integer setting.
     *
     * @param array &$errors The error list reference.
     * @param string $setting The name of the setting.
     * @param array $range The allowed range for the integer value (e.g., ['min' => 0, 'max' => 100]).
     * @param mixed $value The value of the setting to validate.
     */
    private function validateIntegerSetting(
        array &$errors,
        string $setting,
        array $range,
        mixed $value,
    ): void {
        if (! is_int($value)) {
            $errors[$setting][] = 'The value must be an integer.';
            return;
        }

        if ($value < $range['min'] || $value > $range['max']) {
            $errors[$setting][] =
                "The value must be between {$range['min']} and {$range['max']}.";
        }
    }

    /**
     * Validates a float setting.
     *
     * @param array &$errors The error list reference.
     * @param string $setting The name of the setting.
     * @param array $range The allowed range for the float value (e.g., ['min' => 0.0, 'max' => 100.0]).
     * @param mixed $value The value of the setting to validate.
     */
    private function validateFloatSetting(
        array &$errors,
        string $setting,
        array $range,
        mixed $value,
    ): void {
        if (! is_float($value) && ! is_integer($value)) {
            $errors[$setting][] = 'The value must be a float or integer.';
            return;
        }

        if ($value < $range['min'] || $value > $range['max']) {
            $errors[$setting][] =
                "The value must be between {$range['min']} and {$range['max']}.";
        }
    }

    /**
     * Validates a setting that references a database set of options.
     *
     * @param array &$errors The error list reference.
     * @param string $setting The name of the setting.
     * @param array $rules The rules associated with the setting.
     * @param mixed $value The value of the setting to validate.
     * @param array $settings The entire settings array for context (if needed).
     * @param array $tires The entire tires array for context (if needed).
     */
    private function validateDatabaseReferenceSetting(
        array &$errors,
        string $setting,
        array $rules,
        mixed $value,
        array $settings,
        array $tires,
    ): void {
        $options = $this->resolveOptions($rules, $settings, $tires);

        if ($options === null) {
            // A dependency is missing or invalid; its own validation reports it.
            return;
        }

        if (! in_array($value, $options, true)) {
            $errors[$setting][] = 'The value must be one of the allowed options.';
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
    private function resolveOptions(
        array $rules,
        array $settings,
        array $tires,
    ): ?array {
        $node = $rules['options'];

        foreach ($rules['depends_on'] ?? [] as $dependency) {
            $key = match ($dependency['source']) {
                'tire' => $tires[$dependency['position']] ?? null,
                'setting' => $settings[$dependency['key']] ?? null,
            };

            if ($key === null) {
                return null;
            }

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
