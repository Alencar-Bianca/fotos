<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PhotographerSalesLog extends Model
{
    protected $fillable = ['photographer_id', 'order_id', 'entry_type', 'product_description', 'name_client', 'product_origin', 'amount', 'entry_date'];

     public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }

    public function order(): BelongsTo {
        return $this->belongsTo(Order::class);
    }
}
