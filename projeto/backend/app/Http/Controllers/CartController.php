<?php

namespace App\Http\Controllers;

use App\Http\Requests\CartRequest;
use App\Models\{Cart, Photo};
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function addToCart(CartRequest $request) {
        try {
            $data = $request->validated();

            if (empty($data['user_id'])) {
                $data['temporary_id'] = $request->cookie('cart_id') ?? uniqid('cart_', true);
            }

            $result = Cart::addToCart($data);

            if (isset($result['error'])) {
                return response()->json(['success' => false, 'message' => $result['error']], 400);
            }

            return response()->json(['success' => true, $result], 201);
        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao adicionar ao carrinho',
                'error' => $th->getMessage()
            ], 500);
        }
    }


    public function getCartUser($cartId) {
        try {
            $cart = Cart::getCartByUserId($cartId);

            if (!$cart) {
                return response()->json(['success' => false , 'message' => 'Carrinho não encontrado'], 404);
            }

            return response()->json(['success' => true , 'carts'  => $cart], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'success' => false ,
                'message' => 'Erro ao obter carrinho',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function getCartPhotograph($cartId) {
        try {
            $carts = Cart::getCartByPhotograph($cartId);

            if (!$carts) {
                return response()->json(['message' => 'Carrinho não encontrado'], 404);
            }


            return response()->json($carts, 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao obter carrinho',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function deleteCart($cartId) {
        try {
            $deleted = Cart::findCartById($cartId);

            if (!$deleted) {
                return response()->json(['message' => 'Carrinho não encontrado'], 404);
            }

            $deleted->delete();

            return response()->json(['message' => 'Carrinho deletado com sucesso'], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao deletar carrinho',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function deleteAllCart($cartId) {
        try {
            $deleted = Cart::where('user_id', $cartId)->orWhere('temporary_id', $cartId)->delete();

            if (!$deleted) {
                return response()->json(['message' => 'Carrinho não encontrado'], 404);
            }

            return response()->json(['message' => 'Todos os itens do carrinho foram deletados com sucesso'], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao deletar carrinho',
                'error' => $th->getMessage()
            ], 500);
        }
    }

}
