<?php

use App\Enums\UserRole;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
|
| These routes are available without authentication.
|
*/

require __DIR__.'/web/public.php';

/*
|--------------------------------------------------------------------------
| Guest Routes
|--------------------------------------------------------------------------
|
| These routes require the user to not be authenticated.
|
*/

Route::middleware('guest')->group(function () {
    require __DIR__.'/web/guest.php';
});

/*
|--------------------------------------------------------------------------
| Authenticated Routes
|--------------------------------------------------------------------------
|
| These routes require the user to be authenticated.
|
*/

Route::middleware(['auth'])->group(function () {
    require __DIR__.'/web/authenticated.php';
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

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'role:'.UserRole::ADMIN->value])
    ->group(function () {
        require __DIR__.'/web/admin.php';
    });
