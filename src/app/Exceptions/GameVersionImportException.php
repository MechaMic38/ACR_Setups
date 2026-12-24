<?php

namespace App\Exceptions;

use RuntimeException;
use Throwable;

class GameVersionImportException extends RuntimeException
{
    public function __construct(
        public readonly array $errors,
        public readonly bool $validationFailure = false,
        ?Throwable $previous = null,
    ) {
        parent::__construct(
            implode(PHP_EOL, $errors),
            previous: $previous,
        );
    }
}
