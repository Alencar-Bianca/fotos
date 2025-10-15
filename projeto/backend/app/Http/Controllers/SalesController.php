<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use App\Services\PhotographerSalesService;

class SalesController extends Controller
{
    public function photographerSales() {
        $user = Auth::user();
        $photographer = $user->photographer;

        if (!$photographer) {
            return response()->json(['message' => 'Fotógrafo não encontrado'], 404);
        }

        $photographerId = $photographer->id;

        return response()->json([
            'success' => true,
            ...PhotographerSalesService::getPhotographerBalanceData($photographerId),
            'sales' => PhotographerSalesService::getPhotographerSalesFromLog($photographerId),
            'stats' => PhotographerSalesService::getPhotographerSalesStatsFromLog($photographerId),
        ]);

    }
}
