<?php

use App\Http\Middleware\EnsureUserIsPhotographer;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\PhotoController;


Route::controller(PhotoController::class)->prefix('photos')->group(function () {
    Route::post('/add', 'addPhotos')->middleware(['auth:sanctum' , EnsureUserIsPhotographer::class]);
    Route::post('/like-photo', 'likePhotos')->middleware('auth:sanctum');
    Route::post('/upload-photo', 'uploadPhotos')  ->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::post('/comment-photo', 'commentPhotos')->middleware('auth:sanctum');
    Route::post('/add/marcaguada', 'uploadMarcaDagua')->middleware('auth:sanctum');
    Route::get('/all', 'getAllPhotos');
    Route::get('/best', 'getBestPhotos');
    Route::get('/private-image/{filename}', 'show');

    Route::delete('/delete/{id}', 'destroy')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::get('/photo-album/{id}', 'getPhotoAlbum');
    Route::get('/{id}', 'getPhotoById');
});
