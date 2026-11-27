<?php

use App\Enums\UserRole;
use App\Http\Controllers\Api\AuthTokenController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\GameVersionController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\ManufacturerController;
use App\Http\Controllers\Api\SetupBlueprintController;
use App\Http\Controllers\Api\SetupDefinitionController;
use App\Http\Controllers\Api\TireController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\VehicleController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
|
| These routes are available without authentication.
|
*/

// Authentication for external applications
Route::post('/login', [AuthTokenController::class, 'login'])->name('api.auth.login');
Route::post('/register', [AuthTokenController::class, 'register'])->name('api.auth.register');

// Categories
Route::get('/categories', [CategoryController::class, 'index'])->name('api.categories.index');
Route::get('/categories/{category}', [CategoryController::class, 'show'])->name('api.categories.show');

// Game Versions
Route::get('/game-versions/current', [GameVersionController::class, 'current'])->name('api.game-versions.current');
Route::get('/game-versions/{gameVersion}', [GameVersionController::class, 'show'])->name('api.game-versions.show');

// Locations
Route::get('/locations', [LocationController::class, 'index'])->name('api.locations.index');
Route::get('/locations/{location}', [LocationController::class, 'show'])->name('api.locations.show');

// Manufacturers
Route::get('/manufacturers', [ManufacturerController::class, 'index'])->name('api.manufacturers.index');
Route::get('/manufacturers/{manufacturer}', [ManufacturerController::class, 'show'])->name('api.manufacturers.show');

// Setup Blueprints
Route::get('/setup-blueprints/{setupBlueprint}', [SetupBlueprintController::class, 'show'])->name('api.setup-blueprints.show');

// Setup Definitions
Route::get('/setup-definitions/current', [SetupDefinitionController::class, 'current'])->name('api.setup-definitions.current');
Route::get('/setup-definitions/{setupDefinition}', [SetupDefinitionController::class, 'show'])->name('api.setup-definitions.show');

// Tires
Route::get('/tires', [TireController::class, 'index'])->name('api.tires.index');
Route::get('/tires/{tire}', [TireController::class, 'show'])->name('api.tires.show');

// Vehicles
Route::get('/vehicles', [VehicleController::class, 'index'])->name('api.vehicles.index');
Route::get('/vehicles/{vehicle}', [VehicleController::class, 'show'])->name('api.vehicles.show');

/*
|--------------------------------------------------------------------------
| Authenticated Routes
|--------------------------------------------------------------------------
|
| These routes require the user to be authenticated.
|
*/

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/logout', [AuthTokenController::class, 'logout'])->name('api.auth.logout');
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

Route::middleware(['auth:sanctum', 'role:' . UserRole::ADMIN->value])->group(function () {
    // Users
    Route::get('/users', [UserController::class, 'index'])->name('api.users.index');
    Route::get('/users/{user}', [UserController::class, 'show'])->name('api.users.show');
});
