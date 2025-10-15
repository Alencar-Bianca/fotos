<?php

use App\Http\Controllers\FolderController;
use App\Http\Middleware\EnsureUserIsPhotographer;
use Illuminate\Support\Facades\Route;

Route::controller(FolderController::class)->prefix('folder')->group(function () {
    Route::get('/all-photographer/{id}', 'getAllFolderPhotographer')->middleware(['auth:sanctum' , EnsureUserIsPhotographer::class]);
    Route::get('/all/album-by-photographer/{id}', 'getAlbumByPhotographer')->middleware(['auth:sanctum' , EnsureUserIsPhotographer::class]);
    Route::get('/all/event-by-photographer/{id}', 'getEventByPhotographer')->middleware(['auth:sanctum' , EnsureUserIsPhotographer::class]);
    Route::get('/get-one/{id}/{photographerId}', 'getOneFolder')->middleware(['auth:sanctum' , EnsureUserIsPhotographer::class]);
    Route::get('/get-one/event/{id}/{photographerId}', 'getOneFolderEvent')->middleware(['auth:sanctum' , EnsureUserIsPhotographer::class]);
    Route::post('/create', 'createFolder')->middleware(['auth:sanctum' , EnsureUserIsPhotographer::class]);
    Route::delete('/delete/{id}', 'deleteFolder')->middleware(['auth:sanctum' , EnsureUserIsPhotographer::class]);

});
