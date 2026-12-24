<?php

namespace App\Exceptions;

use RuntimeException;

class DryRunRollbackException extends RuntimeException
{
    public function __construct(
        public readonly array $stats,
    ) {
        parent::__construct('Dry run: rolling back transaction.');
    }
}
