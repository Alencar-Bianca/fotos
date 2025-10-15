<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RecentActivityPhotographer extends Model
{
    protected $fillable = ['description', 'img', 'visibility_home', 'approved','photographer_id'];

    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }

    public function recentActivityLike(): HasMany {
        return $this->hasMany(RecentActivityLike::class);
    }

    public function recentActivityComment(): HasMany {
        return $this->hasMany(RecentActivityComment::class);
    }


    public static function getRecentActivities() {
        return self::with(['photographer.user', 'recentActivityLike', 'recentActivityComment.user'])->withCount(['recentActivityLike' , 'recentActivityComment'])->where('visibility_home', 1)->orderByDesc('created_at')->get();
    }
    public static function getRecentActivitiesHome() {
        return self::with(['photographer.user', 'recentActivityLike', 'recentActivityComment.user'])->withCount(['recentActivityLike' , 'recentActivityComment'])->where('visibility_home', 1)->where('approved', 1)->orderByDesc('created_at')->paginate(10);
    }

    public static function getAllRecentActivities() {
        return self::with(['photographer.user', 'recentActivityLike', 'recentActivityComment.user'])->withCount(['recentActivityLike' , 'recentActivityComment'])->where('visibility_home', 0)->orderByDesc('created_at')->get();
    }

    public static function getRecentActivitiesByPhotographerId(int $photographerId) {
        return self::with(['photographer.user', 'recentActivityLike', 'recentActivityComment.user'])->withCount(['recentActivityLike' , 'recentActivityComment'])->where('visibility_home', 1)->where('photographer_id', $photographerId)->orderByDesc('created_at')->paginate(10);
    }

    public static function getBestPhotos() {
        return self::with(['photographer.user'])
            ->withCount(['recentActivityLike as likes_count', 'recentActivityComment as comments_count'])
            ->where('visibility_home', 1)
            ->where('approved', 1)
            ->having('likes_count', '>', 0)
            ->orderByDesc('likes_count')
            ->limit(10)
            ->get();
    }

}
