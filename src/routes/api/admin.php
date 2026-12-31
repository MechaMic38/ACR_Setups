<?php

use App\Http\Controllers\Api\GameVersionImportController;
use App\Http\Controllers\Api\UserController;

// Game Archives
Route::post('/game-version-imports', [GameVersionImportController::class, 'store'])
    ->name('game-version-imports.store');

Route::post('/game-version-imports/{import}/dry-run', [GameVersionImportController::class, 'dryRun'])
    ->name('game-version-imports.dry-run');

Route::post('/game-version-imports/{import}/run', [GameVersionImportController::class, 'run'])
    ->name('game-version-imports.run');

// Users
Route::get('/users', [UserController::class, 'index'])
    ->name('users.index');

Route::get('/users/{user}', [UserController::class, 'show'])
    ->name('users.show');

Route::post('/users', [UserController::class, 'store'])
    ->name('users.store');

Route::patch('/users/{user}', [UserController::class, 'update'])
    ->name('users.update');

Route::delete('/users/{user}', [UserController::class, 'destroy'])
    ->name('users.destroy');
