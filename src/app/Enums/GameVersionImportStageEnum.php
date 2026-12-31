<?php

namespace App\Enums;

enum GameVersionImportStageEnum: string
{
    case VALIDATION = 'validation';
    case IMPORT = 'import';
}
