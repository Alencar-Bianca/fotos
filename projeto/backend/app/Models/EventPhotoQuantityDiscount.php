<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventPhotoQuantityDiscount extends Model
{
    protected $fillable = ['min_quantity', 'discount_percent', 'photographer_id', 'event_id'];

    public function event(): BelongsTo {
        return $this->belongsTo(Event::class);
    }

    public function photographer() {
        return $this->belongsTo(Photographer::class);
    }

     public static function createDiscount(array $data): self {
        return self::updateOrCreate(
            ['event_id' => $data['event_id'], 'min_quantity' => $data['min_quantity']],
            ['discount_percent' => $data['discount_percent'], 'photographer_id' => $data['photographer_id']]
        );
    }
}
