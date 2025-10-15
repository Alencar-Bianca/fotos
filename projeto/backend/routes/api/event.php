<?php

use App\Http\Middleware\EnsureUserIsPhotographer;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\EventController;


Route::controller(EventController::class)->prefix('event')->group(function () {
    Route::post('/event-create', 'eventCreate')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::put('/edit', 'eventEdit')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::get('/photographer/requests/pending/{ownerEventPhotographerId}/{eventId}', 'getRequestEventPhotographer')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::post('/photographer/requests/accept/{id}', 'approveRequest')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::post('/photographer/requests/reject/{id}', 'rejectRequest')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::post('/event-send-request', 'RequestEvent')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::get('/all', 'getAllEvents');
    Route::get('/events-photographer/{id}', 'getEventPhotographer');
    Route::get('/search-events', 'searchEvents');
     Route::get('/folder/{folderId}', 'getPhotosFromFolder');
     Route::get('/get/one-event/{id}', 'getOneEvent');
});

Route::prefix('event/photographer')->controller(EventController::class)->group(function () {
    Route::get('/my-events/{id}', 'myEvents');
});
