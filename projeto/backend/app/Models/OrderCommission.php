<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderCommission extends Model
{
     protected $fillable = ['order_id', 'photographer_id', 'amount', 'commission_type', 'source_photo_id'];

    public function order() {
        return $this->belongsTo(Order::class);
    }

    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }
}
