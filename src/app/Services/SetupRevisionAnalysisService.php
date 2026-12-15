<?php

namespace App\Services;

use App\Data\SetupConfigurationAnalysis;
use App\Data\SetupRevisionAnalysis;
use App\Models\Location;
use App\Models\SetupBlueprint;
use App\Models\SetupConfiguration;
use App\Validation\SetupConfigurationValidator;

class SetupRevisionAnalysisService extends Service
{
    public function __construct(
        private readonly SetupConfigurationValidator $configurationValidator,
    ) {}

    public function analyze(
        Location $location,
        SetupBlueprint $newBlueprint,
        array $configuration,
    ): SetupRevisionAnalysis {
        $analysis = $this->configurationValidator->validate(
            $location,
            $newBlueprint,
            $configuration,
        );

        $settings = $this->analyzeSettings(
            $newBlueprint,
            $configuration['settings'] ?? [],
            $analysis->settingErrors(),
        );

        $tires = $this->analyzeTires(
            $configuration['tires'] ?? [],
            $analysis->tireErrors(),
        );

        return new SetupRevisionAnalysis(
            tires: $tires,
            settings: $settings,
            compatible: $analysis->isValid(),
            reasons: $this->buildReasons($analysis),
        );
    }

    private function analyzeSettings(
        SetupBlueprint $blueprint,
        array $configuration,
        array $errors,
    ): array {
        $settings = [];
        $blueprintSettings = $blueprint->settings ?? [];

        // Settings available in the new blueprint.
        foreach ($blueprintSettings as $setting => $rules) {
            $valueExists = array_key_exists($setting, $configuration);

            $settings[$setting] = [
                'value' => $configuration[$setting] ?? null,
                'status' => ! $valueExists
                    ? 'new'
                    : (empty($errors[$setting]) ? 'compatible' : 'incompatible'),
                'errors' => $errors[$setting] ?? [],
                // 'rules' => $rules,
            ];
        }

        // Settings that existed in the old configuration but were removed.
        foreach ($configuration as $setting => $value) {
            if (array_key_exists($setting, $blueprintSettings)) {
                continue;
            }

            $settings[$setting] = [
                'value' => $value,
                'status' => 'removed',
                'errors' => $errors[$setting] ?? [],
                // 'rules' => null,
            ];
        }

        return $settings;
    }

    private function analyzeTires(
        array $configuration,
        array $errors,
    ): array {
        $tires = [];

        foreach (SetupConfiguration::TIRE_POSITIONS as $position) {
            $valueExists = array_key_exists($position, $configuration);

            $tires[$position] = [
                'value' => $configuration[$position] ?? null,
                'status' => ! $valueExists
                    ? 'missing'
                    : (empty($errors[$position]) ? 'compatible' : 'incompatible'),
                'errors' => $errors[$position] ?? [],
            ];
        }

        return $tires;
    }

    private function buildReasons(
        SetupConfigurationAnalysis $analysis,
    ): array {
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

        return $reasons;
    }
}
