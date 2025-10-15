<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Cart extends Model
{
    protected $fillable = ['user_id', 'temporary_id', 'cartable_id', 'cartable_type', 'photographer_id', 'price'];

    public function user(): BelongsTo {
        return $this->belongsTo(User::class);
    }

    public function cartable(): MorphTo {
        return $this->morphTo();
    }

    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }

    public static function findCartById($cartId) {
        return self::where('id', $cartId)->with(['cartable', 'photographer', 'user'])->first();
    }

    public static function getCartByUserId($cartId) {
        $cartItems = self::where('user_id', $cartId)
            ->orWhere('temporary_id', $cartId)
            ->with(['cartable', 'cartable.photoable', 'photographer.user', 'user'])->get();

        $totalPaid = $cartItems->sum('price');
        return [
            'carts' => $cartItems,
            'total_paid' => $totalPaid,
        ];
    }

    public static function countCartByPhotograph($photographerId) {
        return self::where('photographer_id', $photographerId)->count();
    }



    public static function addToCart($data): array {
        $results = [];

        $userKey = $data['user_id'] ?? $data['temporary_id'] ?? null;

        if (!$userKey) {
            return ['error' => 'Identificador de usuário ou visitante não informado'];
        }

        if (!empty($data['photo_id'])) {
            $photo = Photo::find($data['photo_id']);
            $data['cartable_id'] = $photo->id;
            $data['cartable_type'] = Photo::class;
            $data['price'] = $photo->price ?? 0;

            $results[] = self::create($data);
        }

        if (!empty($data['album_id'])) {
            $album = Album::find($data['album_id']);
            $data['cartable_id'] = $album->id;
            $data['cartable_type'] = Album::class;
            $data['price'] = $album->price ?? 0;

            $results[] = self::create($data);
        }

        if (!empty($data['event_id'])) {
            $event = Event::find($data['event_id']);
            $data['cartable_id'] = $event->id;
            $data['cartable_type'] = Album::class;
            $data['price'] = $event->price ?? 0;

            $results[] = self::create($data);
        }

        return count($results)
            ? ['message' => 'Itens adicionados ao carrinho', 'items' => $results]
            : ['message' => 'Todos os itens já estavam no carrinho'];
    }

    public static function generateTemporaryId(): string {
        return uniqid('cart_', true);
    }
}
