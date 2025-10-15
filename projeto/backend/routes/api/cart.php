<?php

use App\Http\Controllers\CartController;
use App\Http\Middleware\EnsureUserIsPhotographer;
use Illuminate\Support\Facades\Route;

Route::controller(CartController::class)->prefix('cart')->group(function () {
    Route::post('/add', 'addToCart')->middleware(['auth:sanctum']);
    Route::get('/user/{cart}', 'getCartUser')->middleware(['auth:sanctum']);
    Route::get('/photograph/{cart}', 'getCartPhotograph')->middleware(['auth:sanctum']);
    Route::delete('/delete/{cart}', 'deleteCart')->middleware(['auth:sanctum']);
    Route::delete('/delete/all/{cart}', 'deleteAllCart')->middleware(['auth:sanctum']);

});
