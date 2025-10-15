<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PhotoComment extends Model
{
    protected $fillable = ['comment', 'user_id', 'photo_id'];

    public function user(): BelongsTo {
        return $this->belongsTo(User::class);
    }

    public function photo(): BelongsTo {
        return $this->belongsTo(Photo::class);
    }

    public static function addComment($photoId, $userId, $comment) {
        return self::create([
            'photo_id' => $photoId,
            'user_id' => $userId,
            'comment' => $comment,
        ]);
    }

}
