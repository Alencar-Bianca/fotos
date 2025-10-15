<?php

use App\Http\Controllers\SalesController;
use App\Http\Middleware\EnsureUserIsPhotographer;
use Illuminate\Support\Facades\Route;



Route::middleware(['auth:sanctum', EnsureUserIsPhotographer::class])->group(function () {
    Route::get('/sales/photographer', [SalesController::class, 'photographerSales']);
});
