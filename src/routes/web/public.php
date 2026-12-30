<?php

use App\Http\Controllers\Web\AccountDeletionController;
use App\Http\Controllers\Web\EmailChangeController;
use App\Http\Controllers\Web\LocationController;
use App\Http\Controllers\Web\SetupController;
use App\Http\Controllers\Web\VehicleController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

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

// Locations
Route::get('/locations', [LocationController::class, 'index'])
    ->name('locations.index');

Route::get('/locations/{location}/setups', [LocationController::class, 'show'])
    ->name('locations.show');

// Setups
Route::get('/setups/{setup}', [SetupController::class, 'show'])
    ->name('setups.show');

Route::get('/users/{user}/setups', [SetupController::class, 'userIndex'])
    ->name('users.setups.index');

// Vehicles
Route::get('/vehicles', [VehicleController::class, 'index'])
    ->name('vehicles.index');

Route::get('/vehicles/{vehicle}/setups', [VehicleController::class, 'show'])
    ->name('vehicles.show');
