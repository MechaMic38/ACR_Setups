<?php

namespace App\Data;

final readonly class SetupConfigurationAnalysis
{
    /**
     * @param array<string, array{
     *     value: mixed,
     *     is_valid: bool,
     *     errors: array<int, string>
     * }> $tires The configuration tires analysis result.
     *
     * @param array<string, array{
     *     value: mixed,
     *     is_valid: bool,
     *     errors: array<int, string>
     * }> $settings The configuration settings analysis result.
     */
    public function __construct(
        private array $tires,
        private array $settings,
    ) {}

    public function tires(): array
    {
        return $this->tires;
    }

    public function settings(): array
    {
        return $this->settings;
    }

    public function isValid(): bool
    {
        foreach ([$this->tires, $this->settings] as $fields) {
            foreach ($fields as $field) {
                if (! $field['is_valid']) {
                    return false;
                }
            }
        }

        return true;
    }

    public function tireErrors(): array
    {
        return $this->collectErrors($this->tires);
    }

    public function settingErrors(): array
    {
        return $this->collectErrors($this->settings);
    }

    public function errors(): array
    {
        return [
            'tires' => $this->tireErrors(),
            'settings' => $this->settingErrors(),
        ];
    }

    private function collectErrors(array $fields): array
    {
        $errors = [];

        foreach ($fields as $field => $analysis) {
            if ($analysis['errors'] !== []) {
                $errors[$field] = $analysis['errors'];
            }
        }

        return $errors;
    }
}
