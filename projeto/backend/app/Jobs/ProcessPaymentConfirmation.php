<?php

namespace App\Jobs;

use App\Models\Order;
use App\Services\OrderSaveService;
use App\Mail\SendPhotosMail;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ProcessPaymentConfirmation implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $order;

    /**
     * Create a new job instance.
     */
    public function __construct(Order $order)
    {
        $this->order = $order;
    }

    /**
     * Execute the job.
     */
    public function handle(): void {
        try {
            Log::info('Iniciando processamento do pedido: ' . $this->order->id);

            if ($this->order->status === 'paid' && empty($this->order->payment_data)) {
                Log::info('Pedido já foi processado anteriormente: ' . $this->order->id);
                return;
            }

            $this->order->update(['status' => 'paid']);

            $processed = OrderSaveService::processOrderAfterPayment($this->order);

            if (!$processed) {
                Log::error('Erro ao processar comissões do pedido: ' . $this->order->id);
                throw new \Exception('Erro ao processar comissões do pedido');
            }

            Log::info('Pedido processado com sucesso: ' . $this->order->id);


            $orderSaveService = app(OrderSaveService::class);
            $downloadData = $orderSaveService->linkDownload($this->order->user_id, $this->order->id, 'email');

            if (!($downloadData['success'] ?? false)) {
                Log::error('Erro ao gerar link de download: ' . ($downloadData['message'] ?? 'Desconhecido'));
                return;
            }

            $downloadLink = $downloadData['link'];

            Mail::to($this->order->email)->send(new SendPhotosMail($downloadLink, $this->order->id));
            Log::info('Email de download enviado para: ' . $this->order->email);


        } catch (\Exception $e) {
            Log::error('Erro no processamento do pedido ' . $this->order->id . ': ' . $e->getMessage());
            throw $e;
        }
    }


    /**
     * Handle a job failure.
     */
    public function failed(\Throwable $exception): void
    {
        Log::error('Job falhou para o pedido ' . $this->order->id . ': ' . $exception->getMessage());


    }
}
