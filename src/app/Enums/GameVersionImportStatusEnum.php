<?php

namespace App\Enums;

enum GameVersionImportStatusEnum: string
{
    case PENDING = 'pending';
    case PROCESSING = 'processing';
    case VALIDATED = 'validated';
    case COMPLETED = 'completed';
    case FAILED = 'failed';
}
