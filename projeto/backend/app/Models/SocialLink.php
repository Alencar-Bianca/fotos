<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SocialLink extends Model
{
    protected $fillable = ['platform', 'url', 'photographer_id'];

    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }
}
