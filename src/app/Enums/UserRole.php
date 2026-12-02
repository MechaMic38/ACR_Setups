<?php

namespace App\Enums;

/**
 * Enumeration for user roles.
 */
enum UserRole: string
{
    case ADMIN = 'admin';
    case USER = 'user';
}
