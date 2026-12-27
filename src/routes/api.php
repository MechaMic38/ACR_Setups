<?php

use App\Enums\UserRole;
use App\Http\Controllers\Api\AuthTokenController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\GameVersionController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\ManufacturerController;
use App\Http\Controllers\Api\PasswordController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\SetupBlueprintController;
use App\Http\Controllers\Api\SetupConfigurationController;
use App\Http\Controllers\Api\SetupController;
use App\Http\Controllers\Api\SetupDefinitionController;
use App\Http\Controllers\Api\SetupPresetsController;
use App\Http\Controllers\Api\SetupRevisionController;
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

// Setups
Route::get('/setups', [SetupController::class, 'index'])->name('api.setups.index');
Route::get('/setups/{setup}', [SetupController::class, 'show'])->name('api.setups.show');

// Setup Blueprints
Route::get('/setup-blueprints/{setupBlueprint}', [SetupBlueprintController::class, 'show'])->name('api.setup-blueprints.show');

// Setup Configurations
Route::get('/setups/{setup}/configuration', [SetupConfigurationController::class, 'show'])->name('api.setups.configuration.show');

// Setup Definitions
Route::get('/setup-definitions/current', [SetupDefinitionController::class, 'current'])->name('api.setup-definitions.current');
Route::get('/setup-definitions/{setupDefinition}', [SetupDefinitionController::class, 'show'])->name('api.setup-definitions.show');

// Tires
Route::get('/tires', [TireController::class, 'index'])->name('api.tires.index');
Route::get('/tires/{tire}', [TireController::class, 'show'])->name('api.tires.show');

// Vehicles
Route::get('/vehicles', [VehicleController::class, 'index'])->name('api.vehicles.index');
Route::get('/vehicles/{vehicle}', [VehicleController::class, 'show'])->name('api.vehicles.show');

// Vehicle blueprints and presets
Route::get('/vehicles/{vehicle}/blueprint', [SetupBlueprintController::class, 'vehicleShow'])->name('api.vehicles.blueprint.show');
Route::get('/vehicles/{vehicle}/presets', [SetupPresetsController::class, 'vehicleShow'])->name('api.vehicles.presets.show');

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

    // User's own profile
    Route::get('/profile', [ProfileController::class, 'show'])->name('api.profile.show');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('api.profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('api.profile.destroy');
    Route::patch('/profile/password', [PasswordController::class, 'update'])->name('api.profile.password.update');
    Route::get('/profile/setups', [SetupController::class, 'profileIndex'])->name('api.profile.setups.index');

    // Setups
    Route::post('/setups', [SetupController::class, 'store'])->name('api.setups.store');
    Route::patch('/setups/{setup}', [SetupController::class, 'update'])->name('api.setups.update');
    Route::delete('/setups/{setup}', [SetupController::class, 'destroy'])->name('api.setups.destroy');

    // Setup Configurations
    Route::patch('/setups/{setup}/configuration', [SetupConfigurationController::class, 'update'])->name('api.setups.configuration.update');

    // Setup revisions
    Route::get('/setups/{setup}/revision', [SetupRevisionController::class, 'show'])->name('api.setups.revision.show');
    Route::patch('/setups/{setup}/revision', [SetupRevisionController::class, 'revise'])->name('api.setups.revision.revise');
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
    Route::post('/users', [UserController::class, 'store'])->name('api.users.store');
    Route::patch('/users/{user}', [UserController::class, 'update'])->name('api.users.update');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('api.users.destroy');
});
