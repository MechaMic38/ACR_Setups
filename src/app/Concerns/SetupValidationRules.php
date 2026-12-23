<?php

namespace App\Concerns;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rules\Unique;

trait SetupValidationRules
{
    /**
     * Get the validation rules used to validate the setup configuration structure.
     *
     * @return array<int, Unique|ValidationRule|array<mixed>|string>
     */
    protected function configurationRules(): array
    {
        return [
            'configuration' => ['required', 'array'],
            'configuration.tires' => ['required', 'array'],
            'configuration.settings' => ['required', 'array'],
        ];
    }
}
