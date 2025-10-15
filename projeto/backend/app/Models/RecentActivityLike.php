<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RecentActivityLike extends Model
{
    protected $fillable = ['user_id','recent_activity_photographer_id'];

    public function recentActivityPhotographer(): BelongsTo {
        return $this->belongsTo(RecentActivityPhotographer::class);
    }

    public function user(): BelongsTo {
        return $this->belongsTo(User::class);
    }

    public static function toggleLike(int $userId, int $recentActivityId): bool {

        $like = self::where('user_id', $userId)->where('recent_activity_photographer_id', $recentActivityId)->first();

        if ($like) {
            $like->delete();
            return false;
        }

        self::create(['user_id' => $userId, 'recent_activity_photographer_id' => $recentActivityId]);

        return true;
    }
}
