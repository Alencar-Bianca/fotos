<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'public_id',
        'name',
        'surname',
        'email',
        'phone',
        'total_amount',
        'payment_method',
        'status',
        'pix_payload',
        'pix_qr_code_base64',
        'pix_expiration',
        'payment_data',
        'transaction_id',
        'user_id',
    ];

    public function items(): HasMany {
        return $this->hasMany(OrderItem::class);
    }

    public function user() {
        return $this->belongsTo(User::class);
    }

    public function orderCommission(): HasMany {
       return $this->hasMany(OrderCommission::class);
    }

    public function orderItems(): HasMany {
       return $this->hasMany(OrderItem::class);
    }

    public static function getOrderByUserId($userId) {
        return self::where('user_id', $userId)->get();
    }

    public static function getOneOrderByUserId($userId) {
        return self::with(['items.photo'])->where('user_id', $userId)->first();
    }

    public static function findOneOrderByUserId($userId, $orderId) {
        return self::with(['items.photo'])->withCount(['items'])->where('id', $orderId)->where('user_id', $userId)->first();
    }

    public static function getOrdersByUserId($userId) {
        return self::with(['items.photo'])->where('user_id', $userId)->get();
    }

    public static function getAllOrdersApproved() {
        return self::with(['orderItems'])->withCount(['orderItems'])->where('status', 'paid')->orderBy('created_at', 'desc')->get();
    }

    public static function getAllOrders() {
        return self::with(['orderItems'])->withCount(['orderItems'])->orderBy('created_at', 'desc')->get();
    }
}
