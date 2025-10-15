<?php

use App\Http\Controllers\PhotographerController;
use App\Http\Middleware\EnsureUserIsAdmin;
use App\Http\Middleware\EnsureUserIsPhotographer;
use Illuminate\Support\Facades\Route;

Route::controller(PhotographerController::class)->prefix('photographer')->group(function () {
    Route::get('/all', 'allPhotographers');
    Route::get('/{photographer}', 'show');
    Route::get('/by-id/{photographer}', 'showPhotographerById');
    Route::post('/request-withdrawal', 'requestWithdrawal')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::post('/edit', 'photographerEdit')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);

    Route::get('/get/all/withdrawal', 'getAllWithdrawal')->middleware(['auth:sanctum', EnsureUserIsAdmin::class]);
    Route::get('/payment/balance', 'getBalance')->middleware(['auth:sanctum', EnsureUserIsAdmin::class]);
    Route::post('/withdrawal/{id}/approve', 'approveWithdrawal')->middleware(['auth:sanctum', EnsureUserIsAdmin::class]);
    Route::post('/withdrawal/{id}/reject', 'rejectWithdrawal')->middleware(['auth:sanctum', EnsureUserIsAdmin::class]);
});
