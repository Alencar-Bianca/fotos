<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PhotoLike extends Model
{
    protected $fillable = ['user_id', 'photo_id'];

    public function user(): BelongsTo {
        return $this->belongsTo(User::class);
    }

    public function photo(): BelongsTo {
        return $this->belongsTo(Photo::class);
    }

     public static function toggleLike(int $userId, int $photoId): bool {

        $like = self::where('user_id', $userId)->where('photo_id', $photoId)->first();

        if ($like) {
            $like->delete();
            return false;
        }

        self::create(['user_id' => $userId, 'photo_id' => $photoId]);

        return true;
    }

}
