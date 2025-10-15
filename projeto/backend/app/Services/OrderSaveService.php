<?php

namespace App\Services;

use App\Mail\SendPhotosMail;
use App\Models\{
    Order,
    PhotographerBalance,
    OrderCommission,
    OrderItem,
    PhotographerSalesLog,
    Photo,
    Album
};
use App\Services\CloudinaryPhotoService;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class OrderSaveService
{
    public function __construct(CloudinaryPhotoService $cloudinaryService)
    {
        $this->cloudinaryService = $cloudinaryService;
    }

    public static function saveOrder(array $data, string $paymentMethod, ?string $status = 'pending', ?string $transactionId = null, ?string $pixPayload = null, ?string $pixQrCodeBase64 = null, ?string $pixExpiration = null): Order {
        return Order::create([
            'user_id' => Auth::id(),
            'public_id' => Str::uuid(),
            'name' => $data['name'] ?? 'Cliente',
            'surname' => $data['surname'] ?? '',
            'email' => $data['email'] ?? 'cliente@exemplo.com',
            'phone' => $data['phone'] ?? '',
            'status' => $status ?? 'pending',
            'total_amount' => $data['total_amount'] ?? 0,
            'payment_method' => $paymentMethod,
            'transaction_id' => $transactionId,
            'pix_payload' => $pixPayload,
            'pix_qr_code_base64' => $pixQrCodeBase64,
            'pix_expiration' => $pixExpiration,
            'payment_data' => json_encode([
                'photo_id' => $data['photo_id'] ?? [],
                'album_id' => $data['album_id'] ?? [],
                'by_photographer' => $data['by_photographer'] ?? [],
                'owner_commissions' => $data['owner_commissions'] ?? []
            ])
        ]);
    }

    public static function processOrderAfterPayment(Order $order): bool {
        return DB::transaction(function () use ($order) {
            $paymentData = json_decode($order->payment_data, true);

            if (!$paymentData) {
                return false;
            }

            $now = Carbon::now();

            if (!empty($paymentData['photo_id']) && !empty($paymentData['by_photographer'])) {
                self::processPhotoItems($order, $paymentData, $now);
            }

            if (!empty($paymentData['album_id'])) {
                self::processAlbumItems($order, $paymentData, $now);
            }

            if (!empty($paymentData['by_photographer'])) {
                self::processPhotographerCommissions($order, $paymentData);
            }

            if (!empty($paymentData['owner_commissions'])) {
                self::processEventOwnerCommissions($order, $paymentData, $now);
            }

            $order->update(['payment_data' => null]);

            return true;
        });
    }

    private static function processPhotoItems(Order $order, array $paymentData, Carbon $now): void {
        foreach ($paymentData['photo_id'] as $photoId) {
            $photo = Photo::find($photoId);
            if (!$photo) continue;

            $photographerAmount = 0;
            $photographerId = $photo->photographer_id;

            if (isset($paymentData['by_photographer'][$photographerId])) {
                $info = $paymentData['by_photographer'][$photographerId];
                $photoIdsForPhotographer = $info['photo_ids'] ?? [];

                if (in_array($photoId, $photoIdsForPhotographer)) {
                    $totalPhotos = count($photoIdsForPhotographer);
                    if ($totalPhotos > 0) {
                        $photographerAmount = round($info['photographer_amount'] / $totalPhotos, 2);
                    }
                }
            }

            OrderItem::create([
                'order_id' => $order->id,
                'item_type' => 'photo',
                'item_id' => $photoId,
                'price' => $photographerAmount,
            ]);

            PhotographerSalesLog::create([
                'photographer_id' => $photographerId,
                'order_id' => $order->id,
                'entry_type' => 'sale',
                'product_description' => "📸 1 foto",
                'product_origin' => $photo->photoable_type === 'App\\Models\\Event' ? 'event' : 'album',
                'amount' => $photographerAmount,
                'entry_date' => $now,
            ]);
        }
    }

    private static function processAlbumItems(Order $order, array $paymentData, Carbon $now): void {
        foreach ($paymentData['album_id'] as $albumId) {
            $album = Album::find($albumId);
            if (!$album) continue;

            OrderItem::create([
                'order_id' => $order->id,
                'item_type' => 'album',
                'item_id' => $albumId,
                'price' => $album->price ?? 0,
            ]);

            PhotographerSalesLog::create([
                'photographer_id' => $album->photographer_id,
                'order_id' => $order->id,
                'entry_type' => 'sale',
                'product_description' => "📚 Álbum #{$album->id}",
                'product_origin' => 'album',
                'amount' => $album->price ?? 0,
                'entry_date' => $now,
            ]);
        }
    }

    private static function processPhotographerCommissions(Order $order, array $paymentData): void {
        foreach ($paymentData['by_photographer'] as $photographerId => $info) {
            $photographerAmount = $info['photographer_amount'] ?? 0;

            OrderCommission::create([
                'order_id' => $order->id,
                'amount' => $photographerAmount,
                'photographer_id' => $photographerId,
                'commission_type' => 'guest_photographer',
            ]);

            $balance = PhotographerBalance::firstOrNew(['photographer_id' => $photographerId]);
            $balance->total_geral += $photographerAmount;
            $balance->total_acumulado += $photographerAmount;
            $balance->valor_retenido += $photographerAmount;
            $balance->save();

        }
    }

    private static function processEventOwnerCommissions(Order $order, array $paymentData, Carbon $now): void {
        foreach ($paymentData['owner_commissions'] as $ownerId => $commissionAmount) {
            if ($commissionAmount > 0) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'item_type' => 'event_commission',
                    'item_id' => $ownerId,
                    'price' => $commissionAmount,
                ]);

                OrderCommission::create([
                    'order_id' => $order->id,
                    'amount' => $commissionAmount,
                    'photographer_id' => $ownerId,
                    'commission_type' => 'event_owner',
                ]);

                PhotographerSalesLog::create([
                    'photographer_id' => $ownerId,
                    'order_id' => $order->id,
                    'entry_type' => 'commission',
                    'product_description' => '💰 Comissão evento',
                    'product_origin' => 'event',
                    'amount' => $commissionAmount,
                    'entry_date' => $now,
                ]);

                $ownerBalance = PhotographerBalance::firstOrNew(['photographer_id' => $ownerId]);
                $ownerBalance->total_geral += $commissionAmount;
                $ownerBalance->total_acumulado += $commissionAmount;
                $ownerBalance->valor_retenido += $commissionAmount;
                $ownerBalance->save();

            }
        }
    }

    public function linkDownload($userId, $orderId, $type) {
        $order = Order::findOneOrderByUserId($userId, $orderId);

        if (!$order) {
            return ['success' => false, 'message' => 'Pedido não encontrado'];
        }

        if ($order->status !== 'paid') {
            return ['success' => false, 'message' => 'Pedido ainda não foi pago'];
        }

        $originalPublicIds = $order->items
            ->filter(fn($item) => $item->item_type === 'photo' && $item->photo)
            ->map(fn($item) => $item->photo->original_public_id)
            ->filter()
            ->values()
            ->toArray();

        if (empty($originalPublicIds)) {
            return ['success' => false, 'message' => 'Nenhuma foto encontrada para download'];
        }

        $link = $this->cloudinaryService->generateZipUrl($originalPublicIds);

        if (!$link) {
            return ['success' => false, 'message' => 'Erro ao gerar o link de download'];
        }

        if ($type === 'email') {
            Mail::to($order->email)->send(new SendPhotosMail($link, $order->id));
        }

        return ['success' => true, 'message' => 'Link de download enviado para o seu e-mail', 'link' => $link];
    }
}
