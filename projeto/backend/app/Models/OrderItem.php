<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class OrderItem extends Model
{
    protected $fillable = [
        'item_type',
        'item_id',
        'price',
        'order_id',
    ];

    public function order(): BelongsTo {
        return $this->belongsTo(Order::class);
    }

    public function item(): MorphTo {
        return $this->morphTo('item');
    }

    public function photo() {
        return $this->belongsTo(Photo::class, 'item_id');
    }

    public function album(): BelongsTo {
        return $this->belongsTo(Album::class, 'item_id');
    }

    public function photoItems(): HasMany {
        return $this->hasMany(OrderItem::class)->where('item_type', 'photo');
    }


    public function getItemAttribute()
    {
        switch ($this->item_type) {
            case 'photo':
                return $this->photo;
            case 'album':
                return $this->album;
            case 'event_commission':
                return null;
            default:
                return null;
        }
    }

    public static function countTotalPhotosSold() {
        return self::where('item_type', 'photo')
                   ->whereHas('order', function($q) {
                       $q->where('status', 'paid');
                   })
                   ->count();
    }

}
