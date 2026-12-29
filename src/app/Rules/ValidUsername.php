<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Translation\PotentiallyTranslatedString;

class ValidUsername implements ValidationRule
{
    /**
     * Matches usernames containing only letters, numbers,
     * and single underscores between alphanumeric groups.
     */
    private const PATTERN = '/\A[a-zA-Z0-9]+(?:[_-][a-zA-Z0-9]+)*\z/';

    /**
     * Run the validation rule.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value)) {
            return;
        }

        if (preg_match(self::PATTERN, $value) !== 1) {
            $fail('The :attribute may only contain letters, numbers, and single underscore or hyphen between characters.');
        }
    }
}
