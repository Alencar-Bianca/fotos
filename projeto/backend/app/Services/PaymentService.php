<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
class PaymentService {
    protected $client;
    protected $baseUri;
    protected $clientId;
    protected $clientSecret;
    private int $qrCodeExpirationTime = 1800;

    public function __construct() {
        $this->baseUri = config('services.payment.base_uri');
        $this->clientId = config('services.payment.client_id');
        $this->clientSecret = config('services.payment.client_secret');
        $this->client = new \GuzzleHttp\Client(['base_uri' => $this->baseUri]);
    }

    public static function createOrGetCustomer(array $data) {
        $certPath = base_path('cacert.pem');
        $response = Http::withOptions([
            'verify' => $certPath
        ])->withHeaders([
            'access_token' => config('services.payment.client_secret')
        ])->post(config('services.payment.base_uri') . '/v3/customers', [
            'name' => $data['name'],
            'cpfCnpj' => $data['cpfCnpj'] ?? $data['cpf'] ?? $data['cpf_cnpj'] ?? null,
            'email' => $data['email'],
            'mobilePhone' => $data['phone'],
        ]);

        return $response;
    }

    public static function createPaymentPix(array $data) {
        try {
            $certPath = base_path('cacert.pem');

            $customerResponse = self::createOrGetCustomer([
                'name' => $data['name'],
                'cpfCnpj' => $data['cpf_cnpj'] ?? null,
                'email' => $data['email'],
                'phone' => $data['phone'],
            ]);

            if ($customerResponse->failed()) {
                $error = $customerResponse->json();
                return [
                    'success' => false,
                    'message' => 'Erro ao criar cliente',
                    'error' => $error['errors'][0]['description'] ?? 'Erro desconhecido ao criar cliente'
                ];
            }

            $customer = $customerResponse->json();

            $paymentResponse = Http::withOptions([
                'verify' => $certPath
            ])->withHeaders([
                'access_token' => config('services.payment.client_secret')
            ])->post(config('services.payment.base_uri') . '/v3/payments', [
                'customer' => $customer['id'],
                'billingType' => 'PIX',
                'value' => $data['total_amount'],
                'dueDate' => now()->addDays(1)->toDateString(),
                'description' => 'Compra de fotos #' . ($data['photo_id'][0] ?? 'album'),
                'externalReference' => 'order-' . Str::random(10),
            ]);

            if ($paymentResponse->failed()) {
                $error = $paymentResponse->json();
                return [
                    'success' => false,
                    'message' => 'Erro ao criar cobrança',
                    'error' => $error['errors'][0]['description'] ?? 'Erro desconhecido ao criar cobrança'
                ];
            }

            $payment = $paymentResponse->json();
            $paymentId = $payment['id'];

            $pixResponse = Http::withOptions([
                'verify' => $certPath
            ])->withHeaders([
                'access_token' => config('services.payment.client_secret')
            ])->get(config('services.payment.base_uri') . "/v3/payments/{$paymentId}/pixQrCode");

            if ($pixResponse->failed()) {
                return [
                    'success' => false,
                    'message' => 'Erro ao obter QR Code PIX',
                    'error' => $pixResponse->body()
                ];
            }

            $pixData = $pixResponse->json();

            $order = OrderSaveService::saveOrder(
                $data,
                'pix',
                'pending',
                $paymentId,
                $pixData['payload'] ?? null,
                $pixData['encodedImage'] ?? null,
                $pixData['expirationDate'] ?? null
            );

            return [
                'success' => true,
                'message' => 'Pagamento PIX criado com sucesso',
                'data' => [
                    'transaction_id' => $paymentId,
                    'status' => $payment['status'],
                    'qr_code' => $pixData['payload'],
                    'qr_code_base64' => $pixData['encodedImage'],
                    'expiration' => $pixData['expirationDate'],
                    'amount' => $payment['value'],
                    'order_id' => $order->id,
                    'invoice_url' => $payment['invoiceUrl'] ?? null
                ],
                'order' => $order
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => 'Erro ao processar o pagamento',
                'error' => $e->getMessage()
            ];
        }
    }

    public static function createPaymentCreditCard(array $data) {
        try {
            $certPath = base_path('cacert.pem');

            $customerResponse = self::createOrGetCustomer([
                'name' => $data['name'],
                'cpfCnpj' => $data['cpf_cnpj'] ?? null,
                'email' => $data['email'],
                'phone' => $data['phone'],
            ]);

            if ($customerResponse->failed()) {
                $error = $customerResponse->json();
                return [
                    'success' => false,
                    'message' => 'Erro ao criar cliente',
                    'error' => $error['errors'][0]['description'] ?? 'Erro desconhecido ao criar cliente'
                ];
            }

            $customer = $customerResponse->json();

            $creditCardData = [
                'customer' => $customer['id'],
                'billingType' => 'CREDIT_CARD',
                'value' => $data['total_amount'],
                'dueDate' => now()->addDays(30)->toDateString(),
                'description' => 'Compra de fotos #' . ($data['photo_id'][0] ?? 'album'),
                'externalReference' => 'order-' . Str::random(10),
                'creditCard' => [
                    'holderName' => $data['card_holder_name'] ?? $data['name'],
                    'number' => $data['card_number'],
                    'expiryMonth' => $data['card_expiry_month'],
                    'expiryYear' => $data['card_expiry_year'],
                    'ccv' => $data['card_ccv']
                ],
                'creditCardHolderInfo' => [
                    'name' => $data['card_holder_name'] ?? $data['name'],
                    'email' => $data['email'],
                    'cpfCnpj' => $data['cpf_cnpj'] ?? null,
                    'postalCode' => $data['postal_code'] ?? null,
                    'addressNumber' => $data['address_number'] ?? null,
                    'phone' => $data['phone']
                ]
            ];

            $paymentResponse = Http::withOptions([
                'verify' => $certPath
            ])->withHeaders([
                'access_token' => config('services.payment.client_secret')
            ])->post(config('services.payment.base_uri') . '/v3/payments', $creditCardData);

            if ($paymentResponse->failed()) {
                $error = $paymentResponse->json();
                return [
                    'success' => false,
                    'message' => 'Erro ao processar pagamento com cartão',
                    'error' => $error['errors'][0]['description'] ?? 'Erro desconhecido'
                ];
            }

            $payment = $paymentResponse->json();
            $paymentId = $payment['id'];
            $status = $payment['status'];

            $orderStatus = $status === 'CONFIRMED' ? 'paid' : 'pending';

            $order = OrderSaveService::saveOrder(
                $data,
                'credit_card',
                $orderStatus,
                $paymentId
            );

            if ($orderStatus === 'paid') {
                \App\Jobs\ProcessPaymentConfirmation::dispatch($order);
            }

            return [
                'success' => true,
                'message' => $status === 'CONFIRMED' ? 'Pagamento com cartão aprovado' : 'Pagamento em processamento',
                'data' => [
                    'transaction_id' => $paymentId,
                    'status' => $status,
                    'order_id' => $order->id,
                    'amount' => $data['total_amount'] ?? 0,
                    'invoice_url' => $payment['invoiceUrl'] ?? null
                ],
                'order' => $order
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => 'Erro ao processar pagamento com cartão: ' . $e->getMessage()
            ];
        }
    }

    public function verifyPaymentStatus($transactionId) {
        try {
            $certPath = base_path('cacert.pem');

            $response = Http::withOptions([
                'verify' => $certPath,
            ])->withHeaders([
                'access_token' => config('services.payment.client_secret'),
            ])->get(config('services.payment.base_uri') . "/v3/payments/{$transactionId}");



            if ($response->failed()) {
                return response()->json(['success' => false, 'message' => 'Falha ao consultar pagamento', 'error' => $response->body()], 500);
            }

            $payment = $response->json();

            $status = $payment['status'] ?? 'UNKNOWN';

            if ($status === 'RECEIVED' || $status === 'CONFIRMED') {
                $order = Order::where('transaction_id', $transactionId)->first();

                if (!$order) {
                    return response()->json(['success' => false, 'message' => 'Pedido não encontrado']);
                }

                if ($order->status !== 'paid') {
                    \App\Jobs\ProcessPaymentConfirmation::dispatch($order);
                }

                return response()->json([
                    'success' => true,
                    'paid' => true,
                    'status' => $status,
                    'message' => 'Pagamento confirmado'
                ]);
            }

            return response()->json([
                'success' => true,
                'paid' => false,
                'status' => $status,
                'message' => 'Pagamento ainda não confirmado'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao verificar pagamento',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public static function getAsaasBalance(): array {
        try {
            $certPath = base_path('cacert.pem');

            $response = Http::withOptions([
                'verify' => $certPath
            ])->withHeaders([
                'access_token' => config('services.payment.client_secret')
            ])->get(config('services.payment.base_uri') . '/v3/finance/balance');

            if ($response->failed()) {
                return [
                    'success' => false,
                    'message' => 'Falha ao consultar saldo na Asaas',
                    'error' => $response->json() ?? $response->body(),
                ];
            }

            $json = $response->json();

            return [
                'success' => true,
                'balance' => $json['balance'] ?? 0,
                'processing' => $json['processing'] ?? 0,
                'blocked' => $json['blocked'] ?? 0,
                'transferable' => $json['transferable'] ?? 0,
            ];
        } catch (\Throwable $e) {
            return [
                'success' => false,
                'message' => 'Erro ao consultar saldo na Asaas',
                'error' => $e->getMessage(),
            ];
        }
    }

    public static function transferToPix(string $pixKey, string $pixKeyType, float $value, ?string $description = null): array {
        try {
            $certPath = base_path('cacert.pem');

            $payload = [
                'value'           => round($value, 2),
                'pixAddressKey'   => $pixKey,
                'pixAddressKeyType' => strtoupper($pixKeyType),
                'description'     => $description,
            ];

            $res = Http::withOptions(['verify' => $certPath])
                ->withHeaders(['access_token' => config('services.payment.client_secret')])
                ->post(config('services.payment.base_uri') . '/v3/transfers', $payload);

            if ($res->failed()) {
                return ['success' => false, 'error' => $res->json() ?? $res->body()];
            }

            return ['success' => true, 'data' => $res->json()];
        } catch (\Throwable $e) {
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }


}
