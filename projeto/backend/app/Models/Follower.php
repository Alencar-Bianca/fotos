<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Follower extends Model
{
    protected $fillable = ['user_id', 'photographer_id'];

    public function user(): BelongsTo {
        return $this->belongsTo(User::class);
    }
    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }

    public static function followPhotographer($userId, $photographerId) {
        return self::create([
            'user_id' => $userId,
            'photographer_id' => $photographerId,
        ]);
    }

    public static function EventsMyPhotographer($userId) {
        return self::where('user_id', $userId)
            ->with([
                'photographer' => function ($q) use ($userId) {
                    $q->with('user')
                      ->with([
                          'recentActivities' => function ($qa) use ($userId) {
                              $qa->with(['recentActivityComment.user'])->withCount(['recentActivityLike', 'recentActivityComment'])
                                 ->withExists(['recentActivityLike as liked_by_me' => function ($qb) use ($userId) {
                                         $qb->where('user_id', $userId);
                                     },])
                                 ->orderByDesc('created_at');
                          }
                      ]);
                }
            ])->get();
    }


}
