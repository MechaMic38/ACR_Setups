<?php

use App\Rules\NoExternalLinksOrEmails;
use Illuminate\Support\Facades\Validator;

dataset('valid text without external links or emails', [
    'simple text' => 'A great setup for gravel stages.',
    'text with numbers' => 'Setup tested on 3 different stages.',
    'text with punctuation' => 'Excellent setup! Very stable, predictable, and fast.',
    'text with underscores' => 'My_best_gravel_setup',
    'text with hyphens' => 'Front-wheel-drive setup',
    'text with single dots' => 'Version 1.2 is much better.',
    'text with non-ASCII characters' => 'Ottimo assetto per le strade italiane.',
    'text containing an at symbol' => 'The car is currently at maximum grip.',
    'text containing a slash' => 'Front/rear balance is excellent.',
    'empty string' => '',
    'whitespace only' => '   ',
]);

dataset('invalid text containing external links or emails', [
    'email address' => 'Contact me at michael@example.com',
    'email with subdomain' => 'Contact me at michael@mail.example.com',
    'email with plus addressing' => 'Contact me at michael+acr@example.com',
    'email with uppercase characters' => 'Contact me at MICHAEL@EXAMPLE.COM',
    'email with punctuation' => 'Contact me (michael@example.com)!',

    'HTTPS URL' => 'Visit https://example.com',
    'HTTP URL' => 'Visit http://example.com',
    'FTP URL' => 'Download from ftp://example.com',
    'WWW URL' => 'Visit www.example.com',
    'bare domain' => 'Visit example.com',
    'domain with subdomain' => 'Visit setup.example.com',
    'domain with port' => 'Visit example.com:8080',
    'URL with path' => 'Visit https://example.com/setups',
    'URL with query parameters' => 'Visit https://example.com/search?q=rally',

    'Discord invitation domain' => 'Join us at discord.gg/invite',
    'URL at the beginning' => 'https://example.com is my website.',
    'URL at the end' => 'Check out my website: example.com',
    'multiple URLs' => 'Visit example.com or https://another.example.org',
    'email and URL together' => 'Contact michael@example.com or visit example.com',
]);

it('accepts text without external links or emails', function (string $value) {
    $validator = Validator::make(
        ['description' => $value],
        ['description' => [new NoExternalLinksOrEmails()]]
    );

    expect($validator->passes())->toBeTrue();
})->with('valid text without external links or emails');

it('rejects text containing external links or emails', function (string $value) {
    $validator = Validator::make(
        ['description' => $value],
        ['description' => [new NoExternalLinksOrEmails()]]
    );

    expect($validator->passes())->toBeFalse();
})->with('invalid text containing external links or emails');

it('provides a descriptive validation message', function () {
    $validator = Validator::make(
        ['description' => 'Contact me at michael@example.com'],
        ['description' => [new NoExternalLinksOrEmails()]]
    );

    expect($validator->errors()->first('description'))
        ->toBe('The description may not contain links or email addresses.');
});
