<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AlbumPhotographer extends Model
{
    protected $table = 'album_photographer';

    protected $fillable = ['album_id', 'photographer_id'];

    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }
}
