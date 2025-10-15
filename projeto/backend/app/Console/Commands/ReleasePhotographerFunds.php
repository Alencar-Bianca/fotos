<?php

namespace App\Console\Commands;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Facades\Http;
use Illuminate\Console\Command;

use App\Models\PhotographerBalance;
class ReleasePhotographerFunds extends Command {
    protected $signature = 'funds:release';
    protected $description = 'Libera semanalmente parte do saldo retido para os fotógrafos';

    public function handle(): int {
        $certPath = base_path('cacert.pem');

        $asaasResponse = Http::withOptions([
            'verify' => $certPath
        ])->withHeaders([
            'access_token' => config('services.payment.client_secret')
        ])->get(config('services.payment.base_uri') . '/v3/finance/balance');

        if ($asaasResponse->failed()) {
            $this->error('Erro ao obter saldo do Asaas');
            return self::FAILURE;
        }

        $asaasData = $asaasResponse->json();
        $saldoDisponivel = $asaasData['balance'] ?? 0;


        $limiteParaLiberar = $saldoDisponivel * 0.7;

        $balances = PhotographerBalance::where('valor_retenido', '>', 0)->get();

        foreach ($balances as $balance) {
            if ($limiteParaLiberar <= 0) break;

            // Só libera no máximo 50% do valor retido de cada fotógrafo
            $maximoLiberavelFotografo = $balance->valor_retenido * 0.3;

            // Agora vamos ver quanto realmente podemos liberar
            $liberavel = min($maximoLiberavelFotografo, $limiteParaLiberar);

            // Atualiza os valores
            $balance->valor_retenido -= $liberavel;
            $balance->valor_liberado += $liberavel;
            $balance->save();

            $limiteParaLiberar -= $liberavel;
        }

        $this->info('Saldo liberado com sucesso.');
        return self::SUCCESS;
    }


    public function schedule(Schedule $schedule): void
    {
        $schedule->everyMinute();
        // $schedule->weekly();
    }
}
