<?php

use App\Http\Controllers\OrderController;
use App\Http\Middleware\CheckRoleOne;
use Illuminate\Support\Facades\Route;

Route::controller(OrderController::class)->prefix('orders')->group(function () {
    Route::post('/checkout', 'checkout')->middleware(['auth:sanctum']);
    Route::get('/my-orders', 'myOrders')->middleware(['auth:sanctum']);
    Route::get('/get/my-order/{id}', 'getMyOrder')->middleware(['auth:sanctum']);
    Route::post('/download-photos-email', 'downloadPhotosEmail')->middleware(['auth:sanctum']);
    Route::post('/download-photos-link', 'downloadPhotosLink')->middleware(['auth:sanctum']);
    Route::get('/verify-payment/{transactionId}', 'verifyPaymentStatus')->middleware(['auth:sanctum']);
    Route::get('/pix-status/{txid}', 'getPixStatus')->middleware(['auth:sanctum']);
    Route::get('/get/all-orders-approved', 'getAllOrdersApproved')->middleware(['auth:sanctum', CheckRoleOne::class]);
    Route::get('/get/all-orders', 'getAllOrders')->middleware(['auth:sanctum', CheckRoleOne::class]);

});
