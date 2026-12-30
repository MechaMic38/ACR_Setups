<?php

use App\Http\Controllers\Web\AccountController;
use App\Http\Controllers\Web\AccountDeletionController;
use App\Http\Controllers\Web\EmailChangeController;
use App\Http\Controllers\Web\ProfileController;
use App\Http\Controllers\Web\SecurityController;
use App\Http\Controllers\Web\SetupController;
use Illuminate\Support\Facades\Route;

// Profile
Route::get('/profile/setups', [SetupController::class, 'profileIndex'])
    ->name('profile.setups.index');

// Settings
Route::get('/settings/profile', [ProfileController::class, 'edit'])
    ->name('settings.profile.edit');

Route::get('/settings/security', [SecurityController::class, 'edit'])
    ->name('settings.security.edit');

Route::get('/settings/account', [AccountController::class, 'edit'])
    ->name('settings.account.edit');

Route::delete('/settings/account', [AccountController::class, 'destroy'])
    ->name('settings.account.destroy');

// Account Deletion
Route::post('/settings/account/deletion-request', [AccountDeletionController::class, 'request'])
    ->middleware('throttle:3,1')
    ->name('settings.account.deletion.request');

// Email Change
Route::post('/settings/profile/email/resend', [EmailChangeController::class, 'resend'])
    ->middleware('throttle:3,1')
    ->name('settings.profile.email.resend');

Route::delete('/settings/profile/email/cancel', [EmailChangeController::class, 'cancel'])
    ->name('settings.profile.email.cancel');

// Setup creation wizard
Route::get('/setups/create/location', [SetupController::class, 'createLocation'])
    ->name('setups.create.location');

Route::get('/setups/create/vehicle', [SetupController::class, 'createVehicle'])
    ->name('setups.create.vehicle');

Route::get('/setups/create/options', [SetupController::class, 'createOptions'])
    ->name('setups.create.options');

Route::get('/setups/create/configuration', [SetupController::class, 'createConfiguration'])
    ->name('setups.create.configuration');

// Setup editing
Route::get('/setups/{setup}/edit/configuration', [SetupController::class, 'editConfiguration'])
    ->name('setups.edit.configuration');

// Setup revisioning
Route::get('/setups/{setup}/revision/configuration', [SetupController::class, 'reviseConfiguration'])
    ->name('setups.revise.configuration');
