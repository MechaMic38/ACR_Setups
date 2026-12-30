<?php

use App\Http\Controllers\Api\AuthTokenController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\GameVersionController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\ManufacturerController;
use App\Http\Controllers\Api\SetupBlueprintController;
use App\Http\Controllers\Api\SetupConfigurationController;
use App\Http\Controllers\Api\SetupController;
use App\Http\Controllers\Api\SetupDefinitionController;
use App\Http\Controllers\Api\SetupPresetsController;
use App\Http\Controllers\Api\TireController;
use App\Http\Controllers\Api\VehicleController;
use Illuminate\Support\Facades\Route;

// Authentication for external applications
Route::post('/login', [AuthTokenController::class, 'login'])
    ->middleware('throttle:api-login')
    ->name('auth.login');

Route::post('/register', [AuthTokenController::class, 'register'])
    ->middleware('throttle:register')
    ->name('auth.register');

// Categories
Route::get('/categories', [CategoryController::class, 'index'])
    ->name('categories.index');

Route::get('/categories/{category}', [CategoryController::class, 'show'])
    ->name('categories.show');

// Game Versions
Route::get('/game-versions/current', [GameVersionController::class, 'current'])
    ->name('game-versions.current');

Route::get('/game-versions/{gameVersion}', [GameVersionController::class, 'show'])
    ->name('game-versions.show');

// Locations
Route::get('/locations', [LocationController::class, 'index'])
    ->name('locations.index');

Route::get('/locations/{location}', [LocationController::class, 'show'])
    ->name('locations.show');

// Manufacturers
Route::get('/manufacturers', [ManufacturerController::class, 'index'])
    ->name('manufacturers.index');

Route::get('/manufacturers/{manufacturer}', [ManufacturerController::class, 'show'])
    ->name('manufacturers.show');

// Setups
Route::get('/setups', [SetupController::class, 'index'])
    ->name('setups.index');

Route::get('/setups/{setup}', [SetupController::class, 'show'])
    ->name('setups.show');

// Setup Blueprints
Route::get('/setup-blueprints/{setupBlueprint}', [SetupBlueprintController::class, 'show'])
    ->name('setup-blueprints.show');

// Setup Configurations
Route::get('/setups/{setup}/configuration', [SetupConfigurationController::class, 'show'])
    ->name('setups.configuration.show');

// Setup Definitions
Route::get('/setup-definitions/current', [SetupDefinitionController::class, 'current'])
    ->name('setup-definitions.current');

Route::get('/setup-definitions/{setupDefinition}', [SetupDefinitionController::class, 'show'])
    ->name('setup-definitions.show');

// Tires
Route::get('/tires', [TireController::class, 'index'])
    ->name('tires.index');

Route::get('/tires/{tire}', [TireController::class, 'show'])
    ->name('tires.show');

// Vehicles
Route::get('/vehicles', [VehicleController::class, 'index'])
    ->name('vehicles.index');

Route::get('/vehicles/{vehicle}', [VehicleController::class, 'show'])
    ->name('vehicles.show');

// Vehicle blueprints and presets
Route::get('/vehicles/{vehicle}/blueprint', [SetupBlueprintController::class, 'vehicleShow'])
    ->name('vehicles.blueprint.show');

Route::get('/vehicles/{vehicle}/presets', [SetupPresetsController::class, 'vehicleShow'])
    ->name('vehicles.presets.show');
