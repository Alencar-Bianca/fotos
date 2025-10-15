<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\RecentActivityPhotographerController;


Route::controller(RecentActivityPhotographerController::class)->prefix('activities')->group(function () {
       Route::get('/recent', 'recentActivities');
       Route::get('/get/all', 'getAllRecentActivities');
       Route::get('/recent-home', 'recentActivitiesHome');
       Route::post('/add', 'createActivity')->middleware(['auth:sanctum']);
       Route::post('/activity/like', 'likeActivity')->middleware(['auth:sanctum']);
       Route::post('/activity/comment', 'commentActivity')->middleware(['auth:sanctum']);

        Route::post('/{id}/approve', 'approveActivity');
        Route::post('/{id}/reject', 'rejectActivity');

       Route::get('/recent/photographer/{id}', 'recentActivitiesByPhotographerId');
       Route::get('/activity/{id}/comments', [RecentActivityPhotographerController::class, 'getComments']);

});
