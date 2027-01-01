<?php

use App\Enums\UserRole;
use Illuminate\Support\Facades\Route;

Route::name('api.')
    ->middleware('throttle:api')
    ->group(function () {
        /*
        |--------------------------------------------------------------------------
        | Public Routes
        |--------------------------------------------------------------------------
        |
        | These routes are available without authentication.
        |
        */

        require __DIR__.'/api/public.php';

        /*
        |--------------------------------------------------------------------------
        | Authenticated Routes
        |--------------------------------------------------------------------------
        |
        | These routes require the user to be authenticated.
        |
        */

        Route::middleware('auth:sanctum')->group(function () {
            require __DIR__.'/api/authenticated.php';
        });

        /*
        |--------------------------------------------------------------------------
        | Admin-Only Routes
        |--------------------------------------------------------------------------
        |
        | These routes require the user to be authenticated and to have the admin
        | role.
        |
        */

        Route::middleware([
            'auth:sanctum',
            'role:'.UserRole::ADMIN->value,
        ])->group(function () {
            require __DIR__.'/api/admin.php';
        });
    });
