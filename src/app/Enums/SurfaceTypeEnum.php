<?php

namespace App\Enums;

/**
 * Enumeration for surface types.
 */
enum SurfaceTypeEnum: string
{
    case TARMAC = 'Tarmac';
    case GRAVEL = 'Gravel';
    case SNOW = 'Snow';
}
