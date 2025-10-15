<?php

use App\Http\Controllers\UserController;
use App\Http\Middleware\CheckRoleOne;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\RecentActivityPhotographerController;


Route::controller(UserController::class)->prefix('user')->group(function () {
   Route::post('/update', 'EditUser')->middleware(['auth:sanctum']);
   Route::post('/update-password', 'updatePassword')->middleware(['auth:sanctum']);
   Route::post('/follow/photographer', 'followPhotographer')->middleware(['auth:sanctum']);
   Route::post('/unfollow/photographer', 'unfollowPhotographer')->middleware(['auth:sanctum']);
    Route::post('/set-status', 'setStatus')->middleware(['auth:sanctum', CheckRoleOne::class]);
   Route::get('/my-following-photographer', 'myFollowerPhotographer')->middleware(['auth:sanctum']);
   Route::get('/events/my-photographer', 'EventsMyPhotographer')->middleware(['auth:sanctum']);
   Route::get('/me', 'aboutMe')->middleware(['auth:sanctum']);
   Route::get('/get/all', 'getAllUsers')->middleware(['auth:sanctum', CheckRoleOne::class]);

    Route::get('/search-home', 'searchHome');
});


Route::get('/ini', fn() => [
  'loaded_ini'         => php_ini_loaded_file(),
  'upload_max_filesize'=> ini_get('upload_max_filesize'),
  'post_max_size'      => ini_get('post_max_size'),
  'memory_limit'       => ini_get('memory_limit'),
]);
