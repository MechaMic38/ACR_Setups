<?php

use App\Enums\UserRole;
use App\Http\Controllers\Web\AccountController;
use App\Http\Controllers\Web\AccountDeletionController;
use App\Http\Controllers\Web\CategoryController;
use App\Http\Controllers\Web\EmailChangeController;
use App\Http\Controllers\Web\GoogleAuthController;
use App\Http\Controllers\Web\LocationController;
use App\Http\Controllers\Web\ManufacturerController;
use App\Http\Controllers\Web\ProfileController;
use App\Http\Controllers\Web\SecurityController;
use App\Http\Controllers\Web\SetupController;
use App\Http\Controllers\Web\UserController;
use App\Http\Controllers\Web\VehicleController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
|
| These routes are available without authentication.
|
*/

Route::get('/', function () {
    return Inertia::render('public/welcome', []);
})->name('home');

// Account Deletion
Route::get('/account-deletion/{token}', [AccountDeletionController::class, 'show'])
    ->middleware('throttle:10,1')
    ->name('account-deletion.show');
Route::post('/account-deletion/{token}', [AccountDeletionController::class, 'confirm'])
    ->middleware('throttle:10,1')
    ->name('account-deletion.confirm');

// Email Change
Route::get('/email-change/{token}', [EmailChangeController::class, 'show'])
    ->middleware('throttle:10,1')
    ->name('email-change.show');
Route::post('/email-change/{token}', [EmailChangeController::class, 'confirm'])
    ->middleware('throttle:10,1')
    ->name('email-change.confirm');

Route::get('/locations', [LocationController::class, 'index'])->name('locations.index');
Route::get('/locations/{location}/setups', [LocationController::class, 'show'])->name('locations.show');

Route::get('/setups/{setup}', [SetupController::class, 'show'])->name('setups.show');

Route::get('/users/{user}/setups', [SetupController::class, 'userIndex'])->name('users.setups.index');

Route::get('/vehicles', [VehicleController::class, 'index'])->name('vehicles.index');
Route::get('/vehicles/{vehicle}/setups', [VehicleController::class, 'show'])->name('vehicles.show');

/*
|--------------------------------------------------------------------------
| Guest Routes
|--------------------------------------------------------------------------
|
| These routes require the user to not be authenticated.
|
*/

Route::middleware('guest')->group(function () {
    // Google OAuth
    Route::get('/auth/google/redirect', [GoogleAuthController::class, 'redirect'])->name('auth.google.redirect');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');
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
    // Profile
    Route::get('/profile/setups', [SetupController::class, 'profileIndex'])->name('profile.setups.index');

    // Settings
    Route::get('/settings/profile', [ProfileController::class, 'edit'])->name('settings.profile.edit');
    Route::get('/settings/security', [SecurityController::class, 'edit'])->name('settings.security.edit');
    Route::get('/settings/account', [AccountController::class, 'edit'])->name('settings.account.edit');
    Route::delete('/settings/account', [AccountController::class, 'destroy'])->name('settings.account.destroy');

    // Account Deletion
    Route::post('/settings/account/deletion-request', [AccountDeletionController::class, 'request'])
        ->middleware('throttle:3,1')
        ->name('settings.account.deletion.request');

    // Email Change
    Route::post('/settings/profile/email/resend', [EmailChangeController::class, 'resend'])
        ->middleware('throttle:3,1')
        ->name('settings.profile.email.resend');
    Route::delete('/settings/profile/email/cancel', [EmailChangeController::class, 'cancel'])->name('settings.profile.email.cancel');

    // Setup creation wizard
    Route::get('/setups/create/location', [SetupController::class, 'createLocation'])->name('setups.create.location');
    Route::get('/setups/create/vehicle', [SetupController::class, 'createVehicle'])->name('setups.create.vehicle');
    Route::get('/setups/create/options', [SetupController::class, 'createOptions'])->name('setups.create.options');
    Route::get('/setups/create/configuration', [SetupController::class, 'createConfiguration'])->name('setups.create.configuration');

    // Setup editing
    Route::get('/setups/{setup}/edit/configuration', [SetupController::class, 'editConfiguration'])->name('setups.edit.configuration');

    // Setup revisioning
    Route::get('/setups/{setup}/revision/configuration', [SetupController::class, 'reviseConfiguration'])->name('setups.revise.configuration');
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
    ->middleware(['auth', 'role:' . UserRole::ADMIN->value])
    ->group(function () {
        Route::get('/dashboard', function () {
            return Inertia::render('admin/dashboard');
        })->name('admin.dashboard');

        Route::get('/categories', [CategoryController::class, 'adminIndex'])->name('admin.categories.index');
        Route::get('/locations', [LocationController::class, 'adminIndex'])->name('admin.locations.index');
        Route::get('/manufacturers', [ManufacturerController::class, 'adminIndex'])->name('admin.manufacturers.index');
        Route::get('/users', [UserController::class, 'adminIndex'])->name('admin.users.index');
        Route::get('/vehicles', [VehicleController::class, 'adminIndex'])->name('admin.vehicles.index');
    });
