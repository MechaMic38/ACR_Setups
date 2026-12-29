<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Translation\PotentiallyTranslatedString;

class NoExternalLinksOrEmails implements ValidationRule
{
    /**
     * Matches conventional email addresses.
     */
    private const EMAIL_PATTERN =
        '/(?<![\pL\pN._%+-])[\pL\pN._%+-]+@(?:[\pL\pN-]+\.)+[\pL]{2,}(?![\pL\pN.-])/iu';

    /**
     * Matches explicit URLs and bare domain names.
     *
     * Examples:
     * - https://example.com
     * - http://example.com/path
     * - www.example.com
     * - example.com
     * - discord.gg/invite
     */
    private const URL_PATTERN =
        '~(?:(?:https?://|ftp://|www\.)[^\s<>()]+|(?<![@\pL\pN.-])(?:[\pL\pN](?:[\pL\pN-]{0,61}[\pL\pN])?\.)+[\pL]{2,}(?::\d+)?(?:/[^\s<>()]*)?)~iu';

    /**
     * Run the validation rule.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || trim($value) === '') {
            return;
        }

        $containsEmail = preg_match(
            self::EMAIL_PATTERN,
            $value
        ) === 1;

        $containsUrl = preg_match(
            self::URL_PATTERN,
            $value
        ) === 1;

        if ($containsEmail || $containsUrl) {
            $fail('The :attribute may not contain links or email addresses.');
        }
    }
}
