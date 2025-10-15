<?php

namespace App\Services;

use App\Models\{Album, PhotoQuantityDiscount, Photo};
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
class PaymentFlowService {
    public static function processPayment($data) {
        $methods = $data['payment_method'] ?? null;

        $priceData = self::calcPricePhoto($data);
        $data['total_amount'] = $priceData['total_to_pay'];
        $data['by_photographer'] = $priceData['by_photographer'];
        $data['owner_commissions'] = $priceData['owner_commissions'];
        switch ($methods) {
            case 'pix':
                return self::processPixPayment($data);
            case 'credit_card':
                return self::processCreditCardPayment($data);
            default:
                return ['success' => false, 'error' => 'Método de pagamento inválido'];
        }
    }


    private static function processPixPayment($data) {

        $resp = PaymentService::createPaymentPix($data);

        if (!isset($resp['success']) || $resp['success'] === false) {
            $errorMessage = $resp['error'] ?? ($resp['message'] ?? 'Erro desconhecido');
            return ['success' => false, 'error' => $errorMessage];
        }


        return ['success' => true, 'message' => 'Pix  processado com sucesso', 'data' => $resp['data'] ?? [], 'order' => $resp['order'] ?? []];
    }

    private static function processCreditCardPayment($data) {
        $resp =  PaymentService::createPaymentCreditCard($data);

        if (!isset($resp['success']) || $resp['success'] === false) {
            $errorMessage = $resp['error'] ?? ($resp['message'] ?? 'Erro desconhecido');
            return ['success' => false, 'error' => $errorMessage];
        }

        return ['success' => true, 'message' => 'Pagamento  processado com sucesso', 'data' => $resp['data'] ?? [], 'order' => $resp['order'] ?? []];
    }

    private static function calcPricePhoto($data) {
        $commissionPercent = 20;
        $total = 0;
        $commissionPerPhotographer = [];
        $eventOwnerCommissions = [];

        if (!empty($data['photo_id'])) {
            $photos = Photo::with(['photoable', 'photographer'])->whereIn('id', $data['photo_id'])->get();

            $photosGrouped = $photos->groupBy(function($photo) {
                return $photo->photoable_type . '-' . $photo->photoable_id;
            });

            foreach ($photosGrouped as $groupKey => $photosGroup) {
                list($type, $id) = explode('-', $groupKey);
                $photoCount = $photosGroup->count();

                if ($type === Album::class) {
                    $album = $photosGroup->first()->photoable;
                    if (!$album) continue;

                    $unitPrice = $album->price ?? 0;
                    $subtotal = $unitPrice * $photoCount;
                    $finalPrice = $subtotal;

                    if ($album->multiple_discounts) {
                        $discountRules = PhotoQuantityDiscount::where('album_id', $album->id)
                            ->orderBy('min_quantity', 'desc')->get();

                        foreach ($discountRules as $rule) {
                            if ($photoCount >= $rule->min_quantity) {
                                $discountPercent = $rule->discount_percent;
                                $finalPrice = $subtotal * (1 - $discountPercent / 100);
                                break;
                            }
                        }
                    }

                    $photosByPhotographer = $photosGroup->groupBy('photographer_id');
                    $totalPhotosInGroup = $photoCount;

                    foreach ($photosByPhotographer as $photographerId => $photosOfPhotographer) {
                        $countPhotographer = $photosOfPhotographer->count();
                        $proportionalValue = ($countPhotographer / $totalPhotosInGroup) * $finalPrice;

                        $commission = ($proportionalValue * $commissionPercent) / 100;
                        $photographerAmount = $proportionalValue - $commission;

                        $photoIdsArray = $photosOfPhotographer->pluck('id')->toArray();

                        if (!isset($commissionPerPhotographer[$photographerId])) {
                            $commissionPerPhotographer[$photographerId] = [
                                'photographer_amount' => 0,
                                'commission' => 0,
                                'total' => 0,
                                'photo_ids' => [],
                            ];
                        }

                        $commissionPerPhotographer[$photographerId]['photographer_amount'] += $photographerAmount;
                        $commissionPerPhotographer[$photographerId]['commission'] += $commission;
                        $commissionPerPhotographer[$photographerId]['total'] += $proportionalValue;
                        $commissionPerPhotographer[$photographerId]['photo_ids'] = array_merge(
                            $commissionPerPhotographer[$photographerId]['photo_ids'],
                            $photoIdsArray
                        );
                    }

                    $total += $finalPrice;
                }

                elseif ($type === Event::class) {
                    $event = $photosGroup->first()->photoable;
                    if (!$event) continue;

                    $unitPrice = $event->price ?? 0;
                    $subtotal = $unitPrice * $photoCount;
                    $finalPrice = $subtotal;

                    if ($event->multiple_discounts) {
                        $discountRules = $event->eventPhotoQuantityDiscount()
                            ->orderBy('min_quantity', 'desc')->get();

                        foreach ($discountRules as $rule) {
                            if ($photoCount >= $rule->min_quantity) {
                                $discountPercent = $rule->discount_percent;
                                $finalPrice = $subtotal * (1 - $discountPercent / 100);
                                break;
                            }
                        }
                    }

                    $eventOwnerId = $event->photographer_id;
                    $photosByPhotographer = $photosGroup->groupBy('photographer_id');
                    $totalPhotosInGroup = $photoCount;

                    foreach ($photosByPhotographer as $photographerId => $photosOfPhotographer) {
                        $countPhotographer = $photosOfPhotographer->count();
                        $proportionalValue = ($countPhotographer / $totalPhotosInGroup) * $finalPrice;

                        if ($photographerId == $eventOwnerId) {
                            $commission = ($proportionalValue * $commissionPercent) / 100;
                            $photographerAmount = $proportionalValue - $commission;
                        } else {
                            $extraDiscountPercent = $event->my_commission ?? 0;
                            $totalCommissionPercent = $commissionPercent + $extraDiscountPercent;

                            $commission = ($proportionalValue * $totalCommissionPercent) / 100;
                            $photographerAmount = $proportionalValue - $commission;

                            $extraCommission = ($proportionalValue * $extraDiscountPercent) / 100;

                            if (!isset($eventOwnerCommissions[$eventOwnerId])) {
                                $eventOwnerCommissions[$eventOwnerId] = 0;
                            }
                            $eventOwnerCommissions[$eventOwnerId] += $extraCommission;
                        }

                        $photoIdsArray = $photosOfPhotographer->pluck('id')->toArray();

                        if (!isset($commissionPerPhotographer[$photographerId])) {
                            $commissionPerPhotographer[$photographerId] = [
                                'photographer_amount' => 0,
                                'commission' => 0,
                                'total' => 0,
                                'photo_ids' => [],
                            ];
                        }

                        $commissionPerPhotographer[$photographerId]['photographer_amount'] += $photographerAmount;
                        $commissionPerPhotographer[$photographerId]['commission'] += $commission;
                        $commissionPerPhotographer[$photographerId]['total'] += $proportionalValue;
                        $commissionPerPhotographer[$photographerId]['photo_ids'] = array_merge(
                            $commissionPerPhotographer[$photographerId]['photo_ids'],
                            $photoIdsArray
                        );
                    }

                    $total += $finalPrice;
                }
            }
        }

        // restante do código para albums sem fotos individuais e retorno...

        if (!empty($data['album_id'])) {
            $albums = Album::withCount('photos')->whereIn('id', $data['album_id'])->get();

            foreach ($albums as $album) {
                $photographerId = $album->owner_photographer_id ?? null;
                if (!$photographerId) continue;

                $photoCount = $album->photos_count ?? 1;
                $subtotal = $album->price * $photoCount;
                $finalPrice = $subtotal;

                if ($album->multiple_discounts) {
                    $albumDiscounts = PhotoQuantityDiscount::where('album_id', $album->id)
                        ->orderBy('min_quantity', 'desc')->get();

                    foreach ($albumDiscounts as $discountRule) {
                        if ($photoCount >= $discountRule->min_quantity) {
                            $discountPercent = $discountRule->discount_percent;
                            $finalPrice = $subtotal * (1 - $discountPercent / 100);
                            break;
                        }
                    }
                }

                $commission = ($finalPrice * $commissionPercent) / 100;
                $photographerAmount = $finalPrice - $commission;

                if (!isset($commissionPerPhotographer[$photographerId])) {
                    $commissionPerPhotographer[$photographerId] = [
                        'photographer_amount' => 0,
                        'commission' => 0,
                        'total' => 0,
                    ];
                }

                $commissionPerPhotographer[$photographerId]['photographer_amount'] += $photographerAmount;
                $commissionPerPhotographer[$photographerId]['commission'] += $commission;
                $commissionPerPhotographer[$photographerId]['total'] += $finalPrice;

                $total += $finalPrice;
            }
        }

        return [
            'total_to_pay' => $total,
            'by_photographer' => $commissionPerPhotographer,
            'owner_commissions' => $eventOwnerCommissions,
        ];
    }










}
