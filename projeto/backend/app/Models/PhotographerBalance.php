<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PhotographerBalance extends Model
{
    protected $fillable = [ 'photographer_id', 'total_acumulado', 'valor_liberado', 'valor_retenido' ];

    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }

    public static function getBalanceByPhotographerId($photographerId) {
        return self::where('photographer_id', $photographerId)->first();
    }
}
