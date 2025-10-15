<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

class PhotoQuantityDiscount extends Model
{
    protected $fillable = ['min_quantity', 'discount_percent', 'album_id'];

    public function album(): BelongsTo {
        return $this->belongsTo(Album::class);
    }

    public static function createDiscount(array $data): self {
        return self::updateOrCreate(
            ['album_id' => $data['album_id'], 'min_quantity' => $data['min_quantity']],
            ['discount_percent' => $data['discount_percent']]
        );
    }

    public static function getDiscountsByAlbumId($albumId) {
        return self::where('album_id', $albumId)->get();
    }

    public static function syncForAlbum(int $albumId, array $items): void {
        DB::transaction(function () use ($albumId, $items) {
            $byMin = [];
            foreach ($items as $d) {
                $min = (int) $d['min_quantity'];
                $byMin[$min] = [
                    'album_id'        => $albumId,
                    'min_quantity'    => $min,
                    'discount_percent'=> (float) $d['discount_percent'],
                ];
            }
            $rows = array_values($byMin);

            if (!empty($rows)) {
                self::upsert(
                    $rows,
                    ['album_id', 'min_quantity'],
                    ['discount_percent']
                );
            }

            // apaga o que NÃO veio
            $mins = array_column($rows, 'min_quantity');
            self::where('album_id', $albumId)
                ->when(!empty($mins), fn($q) => $q->whereNotIn('min_quantity', $mins))
                ->when(empty($mins), fn($q) => $q) // se vazio, apaga todos
                ->delete();
        });
    }
}
