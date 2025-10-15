<?php

namespace App\Http\Controllers;

use App\Http\Requests\OrderRequest;
use Illuminate\Support\Facades\Mail;
use Illuminate\Http\Request;
use App\Mail\SendPhotosMail;
use App\Models\Order;
use App\Services\{CloudinaryPhotoService, PaymentFlowService, OrderSaveService, PaymentService};
use Auth;
use Illuminate\Support\Facades\Log;

class OrderController extends Controller
{

    public function __construct(CloudinaryPhotoService $cloudinaryService, OrderSaveService $orderSaveService, PaymentService $paymentService) {
        $this->cloudinaryService = $cloudinaryService;
        $this->orderSaveService = $orderSaveService;
        $this->paymentService = $paymentService;
    }

    public function checkout(OrderRequest $request) {
       try {
            $validated = $request->validated();
            $resp = PaymentFlowService::processPayment($validated);

            if($resp['success'] === false) {
                return response()->json(['success'=> false ,'message' => 'Falha ao processar o pagamento', 'error' => $resp['error']]);
            }

            return response()->json(['success'=> true , 'message' => $resp['message'], 'data' => $resp['data'] ?? [], 'order' => $resp['order'] ?? [] ]);
        } catch (\Exception $e) {
            return response()->json(['success'=> false , 'message' => 'Falha ao fazer o pedido', 'error' => $e->getMessage()]);
        }
    }

    public function verifyPaymentStatus($transactionId) {
        $pay = $this->paymentService->verifyPaymentStatus($transactionId);
        $order =  Order::where('transaction_id', $transactionId)->first();

        if (!$order) {
            return response()->json(['success' => false, 'message' => 'Pedido não encontrado']);
        }

        if ($order->status === 'paid') {
            return response()->json(['success' => true, 'paid' => true, 'message' => 'Pagamento confirmado', 'order' => $order, 'payment' => $pay]);
        }

        return response()->json(['success' => true, 'paid' => false, 'message' => 'Pagamento ainda não confirmado', 'order' => $order, 'payment' => $pay]);
    }

    public function getPixStatus($txid) {
        $order = Order::where('transaction_id', $txid)->first();

        if (!$order) {
            return response()->json(['success' => false, 'message' => 'Pedido não encontrado']);
        }

        return response()->json([
            'success' => true,
            'status' => $order->status,
            'order_id' => $order->id
        ]);
    }

    public function getMyOrder($id) {
        try {
            $user = Auth::user();

            if (!$user) {
                return response()->json(['success' => false, 'message' => 'Usuário não autenticado']);
            }

            $order = Order::findOneOrderByUserId($user->id, $id);

            if (!$order) {
                return response()->json(['success' => false, 'message' => 'Pedido não encontrado']);
            }

            return response()->json(['success' => true, 'order' => $order]);
        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao buscar pedidos', 'error' => $th->getMessage()]);
        }
    }

    public function myOrders(Request $request) {
        try {
            $user = Auth::user();

            if (!$user) {
                return response()->json(['success' => false, 'message' => 'Usuário não autenticado']);
            }

            $orders = Order::getOrdersByUserId($user->id);

            return response()->json(['success' => true, 'orders' => $orders]);
        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao buscar pedidos', 'error' => $th->getMessage()]);
        }
    }

    public function getAllOrdersApproved() {
        try {
            $orders = Order::getAllOrdersApproved();
            return response()->json(['success' => true, 'orders' => $orders]);
        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao buscar pedidos', 'error' => $th->getMessage()]);
        }
    }

    public function getAllOrders() {
        try {
            $orders = Order::getAllOrders();
            return response()->json(['success' => true, 'orders' => $orders]);
        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao buscar pedidos', 'error' => $th->getMessage()]);
        }
    }

    public function downloadPhotosEmail(Request $request) {
        try {
            $user = Auth::user();

            if (!$user) {
                return response()->json(['success' => false, 'message' => 'Usuário não autenticado']);
            }

            $resp = $this->orderSaveService->linkDownload($user->id, $request->orderId, 'email');

            if ($resp['success'] === false) {
                return response()->json(['success' => false, 'message' => $resp['message'], 'error' => $resp['error'] ?? null]);
            }

            return response()->json(['success' => true, 'message' => 'Link de download enviado para o seu e-mail']);
        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao gerar o link de download', 'error' => $th->getMessage()]);
        }
    }

    public function downloadPhotosLink(Request $request) {
        try {
            $user = Auth::user();

            if (!$user) {
                return response()->json(['success' => false, 'message' => 'Usuário não autenticado']);
            }

            $resp = $this->orderSaveService->linkDownload($user->id, $request->orderId, 'link');

            if ($resp['success'] === false) {
                return response()->json(['success' => false, 'message' => $resp['message']]);
            }

            return response()->json(['success' => true, 'message' => '', 'link' => $resp['link']]);
        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao gerar o link de download', 'error' => $th->getMessage()]);
        }
    }
}
