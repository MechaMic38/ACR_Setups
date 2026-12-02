<?php

namespace App\Enums;

/**
 * Enumeration for surface conditions.
 */
enum SurfaceConditionEnum: string
{
    case DRY = 'Dry';
    case WET = 'Wet';
    case SNOW = 'Snow';
    case ICE = 'Ice';
}
