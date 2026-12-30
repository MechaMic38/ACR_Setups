<?php

use App\Http\Controllers\Api\AuthTokenController;
use App\Http\Controllers\Api\PasswordController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\SetupConfigurationController;
use App\Http\Controllers\Api\SetupController;
use App\Http\Controllers\Api\SetupRevisionController;
use Illuminate\Support\Facades\Route;

Route::get('/logout', [AuthTokenController::class, 'logout'])
    ->name('auth.logout');

// User's own profile
Route::get('/profile', [ProfileController::class, 'show'])
    ->name('profile.show');

Route::patch('/profile', [ProfileController::class, 'update'])
    ->name('profile.update');

Route::delete('/profile', [ProfileController::class, 'destroy'])
    ->name('profile.destroy');

Route::patch('/profile/password', [PasswordController::class, 'update'])
    ->name('profile.password.update');

Route::get('/profile/setups', [SetupController::class, 'profileIndex'])
    ->name('profile.setups.index');

// Setups
Route::post('/setups', [SetupController::class, 'store'])
    ->name('setups.store');

Route::patch('/setups/{setup}', [SetupController::class, 'update'])
    ->name('setups.update');

Route::delete('/setups/{setup}', [SetupController::class, 'destroy'])
    ->name('setups.destroy');

// Setup Configurations
Route::patch('/setups/{setup}/configuration', [SetupConfigurationController::class, 'update'])
    ->name('setups.configuration.update');

// Setup revisions
Route::get('/setups/{setup}/revision', [SetupRevisionController::class, 'show'])
    ->name('setups.revision.show');

Route::patch('/setups/{setup}/revision', [SetupRevisionController::class, 'revise'])
    ->name('setups.revision.revise');
