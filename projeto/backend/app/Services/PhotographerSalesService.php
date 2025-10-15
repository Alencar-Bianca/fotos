<?php

namespace App\Services;

use App\Models\{OrderCommission, Photo, PhotographerSalesLog, Cart, PhotographerBalance, Order};
use Illuminate\Database\Eloquent\Collection;

class PhotographerSalesService
{

    public static function getPhotographerSalesFromLog($photographerId): array {
        return PhotographerSalesLog::where('photographer_id', $photographerId)
            ->orderByDesc('entry_date')
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'order_id' => $log->order_id,
                    'type' => $log->entry_type,
                    'name' => $log->name_client,
                    'products' => $log->product_description,
                    'description' => $log->product_origin ?? '',
                    'date' => \Carbon\Carbon::parse($log->entry_date)->format('d/m/Y'),
                    'total' => 'R$ ' . number_format($log->amount, 2, ',', '.'),
                    'value' => (float) $log->amount,
                ];
            })->toArray();
    }






    public static function getPhotographerBalanceData($photographerId)
    {
        try {
            return [
                'totalCarts' => Cart::countCartByPhotograph($photographerId) ?? 0,
                'balance' => PhotographerBalance::getBalanceByPhotographerId($photographerId),
                'monthlyEarnings' => OrderCommission::where('photographer_id', $photographerId)
                    ->whereHas('order', fn ($q) => $q->where('status', 'paid'))
                    ->whereMonth('created_at', now()->month)
                    ->whereYear('created_at', now()->year)
                    ->sum('amount') ?? 0
            ];
        } catch (\Exception $e) {
            \Log::error('Erro em getPhotographerBalanceData: ' . $e->getMessage());
            return [
                'totalCarts' => 0,
                'balance' => null,
                'monthlyEarnings' => 0
            ];
        }
    }

    public static function getPhotographerSalesStatsFromLog($photographerId) {
        $logs = PhotographerSalesLog::where('photographer_id', $photographerId)->get();

        $stats = [
            'direct_sales' => ['count' => 0, 'amount' => 0],
            'event_commissions' => ['count' => 0, 'amount' => 0],
            'total' => ['count' => 0, 'amount' => 0],
        ];

        foreach ($logs as $log) {
            $type = $log->entry_type;
            if ($type === 'direct_sale' || $type === 'event_commission') {
                $stats[$type === 'direct_sale' ? 'direct_sales' : 'event_commissions']['count']++;
                $stats[$type === 'direct_sale' ? 'direct_sales' : 'event_commissions']['amount'] += $log->amount;
            }

            $stats['total']['count']++;
            $stats['total']['amount'] += $log->amount;
        }

        return $stats;
    }

}
