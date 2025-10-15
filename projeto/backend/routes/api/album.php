<?php

use App\Http\Middleware\EnsureUserIsPhotographer;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AlbumController;


Route::controller(AlbumController::class)->prefix('album')->group(function () {
    Route::post('/create', 'createAlbum')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::get('/{album}/collaborators', [AlbumController::class, 'getAlbumCollaborators']);
    Route::post('/send-collaboration', 'sendCollaboration')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::post('/create/status', 'createAlbumStatus')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::put('/edit', 'editAlbum')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::get('/all', 'getAlbums');
    Route::get('/folder/{folderId}', 'getPhotosFromFolder');
    Route::get('/get-albums/photographer/{id}', 'getAlbumsPhotographer');
    Route::get('/public/get-albums/photographer/{id}', 'getPublicAlbumsPhotographer');
    Route::get('/search-album', 'searchAlbum');
    Route::post('/photo-price', 'photoPrice')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);

    Route::get('/{id}', 'getOneAlbum');
    Route::get('/get/one-album-photographer/{id}', 'getOnePhotographerAlbum')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);
    Route::post('/validate-password', 'validatePassword');

    Route::delete('/{id}', 'destroy')->middleware(['auth:sanctum', EnsureUserIsPhotographer::class]);

});
