<?php

use App\Enums\UserRole;
use App\Http\Controllers\Web\LocationController;
use App\Http\Controllers\Web\ProfileController;
use App\Http\Controllers\Web\SetupController;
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

// Route::inertia('/', 'welcome')->name('home');
Route::get('/', function () {
    return Inertia::render('public/welcome', []);
})->name('home');

Route::get('/locations', [LocationController::class, 'index'])->name('locations.index');
Route::get('/locations/{location}/setups', [LocationController::class, 'show'])->name('locations.show');

Route::get('/setups/{setup}', [SetupController::class, 'show'])->name('setups.show');

Route::get('/vehicles', [VehicleController::class, 'index'])->name('vehicles.index');
Route::get('/vehicles/{vehicle}/setups', [VehicleController::class, 'show'])->name('vehicles.show');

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
    Route::get('/profile/setups', [SetupController::class, 'userIndex'])->name('profile.setups.index');

    // Settings
    Route::get('/settings/profile', [ProfileController::class, 'edit'])->name('settings.profile.edit');
    Route::delete('/settings/profile', [ProfileController::class, 'destroy'])->name('settings.profile.destroy');

    // Setup creation wizard
    Route::get('/setups/create/location', [SetupController::class, 'createLocation'])->name('setups.create.location');
    Route::get('/setups/create/vehicle', [SetupController::class, 'createVehicle'])->name('setups.create.vehicle');
    Route::get('/setups/create/options', [SetupController::class, 'createOptions'])->name('setups.create.options');
    Route::get('/setups/create/configuration', [SetupController::class, 'createConfiguration'])->name('setups.create.configuration');

    Route::inertia('dashboard', 'dashboard')->name('dashboard');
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
        // TODO
    });

require __DIR__.'/settings.php';
