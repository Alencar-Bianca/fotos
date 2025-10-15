<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WithdrawalRequest extends Model
{
    protected $fillable = ['name', 'amount', 'status', 'document', 'pix_key_type', 'pix_key', 'photographer_id', 'transfer_id', 'transfer_status', 'transfer_fee', 'net_value', 'transferred_at'];

    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }

    public static function createRequest(int $photographerId, array $data) {
        return self::create([
            'photographer_id' => $photographerId,
            'name'            => $data['name'],
            'amount'          => $data['amount'],
            'document'        => $data['document'] ?? null,
            'pix_key_type'    => $data['pix_key_type'],
            'pix_key'         => $data['pix_key'],
            'status'          => 'pending',
        ]);
    }

    public static function getAllWithdrawalRequests() {
        return self::with('photographer.user')->get();
    }
}
