<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RecentActivityComment extends Model
{
    protected $fillable = ['comment', 'user_id', 'recent_activity_photographer_id'];

    public function recentActivityPhotographer(): BelongsTo {
        return $this->belongsTo(RecentActivityPhotographer::class);
    }

    public function user(): BelongsTo {
        return $this->belongsTo(User::class);
    }

    public static function createComment(int $userId, int $recentActivityId, string $comment): self {
        return self::create([
            'user_id' => $userId,
            'recent_activity_photographer_id' => $recentActivityId,
            'comment' => $comment
        ]);
    }
    public static function getComments(int $recentActivityId) {
        return self::with(['user'])->where('recent_activity_photographer_id', $recentActivityId)->orderByDesc('created_at')->get();
    }
}
