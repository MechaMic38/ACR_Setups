<?php

use App\Http\Controllers\Web\CategoryController;
use App\Http\Controllers\Web\LocationController;
use App\Http\Controllers\Web\ManufacturerController;
use App\Http\Controllers\Web\UserController;
use App\Http\Controllers\Web\VehicleController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/dashboard', function () {
    return Inertia::render('admin/dashboard');
})->name('dashboard');

// Categories
Route::get('/categories', [CategoryController::class, 'adminIndex'])
    ->name('categories.index');

Route::get(
    '/game-versions',
    fn () => Inertia::render('admin/game-versions/index')
)->name('game-versions.index');

// Locations
Route::get('/locations', [LocationController::class, 'adminIndex'])
    ->name('locations.index');

// Manufacturers
Route::get('/manufacturers', [ManufacturerController::class, 'adminIndex'])
    ->name('manufacturers.index');

// Users
Route::get('/users', [UserController::class, 'adminIndex'])
    ->name('users.index');

// Vehicles
Route::get('/vehicles', [VehicleController::class, 'adminIndex'])
    ->name('vehicles.index');

