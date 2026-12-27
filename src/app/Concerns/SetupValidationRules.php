<?php

namespace App\Concerns;

use App\Rules\NoExternalLinksOrEmails;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rules\Unique;

trait SetupValidationRules
{
    public const TITLE_MAX_LENGTH = 50;
    public const DESCRIPTION_MAX_LENGTH = 1000;

    /**
     * Get the validation rules used to validate the setup metadata (title and description).
     *
     * @return array<int, Unique|ValidationRule|array<mixed>|string>
     */
    protected function metadataRules(): array
    {
        return [
            'title' => [
                'required',
                'string',
                'min:1',
                'max:' . self::TITLE_MAX_LENGTH,
                new NoExternalLinksOrEmails(),
            ],

            'description' => [
                'nullable',
                'string',
                'max:' . self::DESCRIPTION_MAX_LENGTH,
                new NoExternalLinksOrEmails(),
            ],
        ];
    }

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
