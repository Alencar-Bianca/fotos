<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Requests\{RequestWithdrawalRquest, PhotographerRequest};
use App\Models\{PhotographerBalance, Photographer, WithdrawalRequest};
use App\Services\{ImageService, PhotographerSalesService, PaymentService};
use App\Support\PixHelper;

class PhotographerController extends Controller
{

    public function photographerEdit(PhotographerRequest $request) {
        $user = $request->user();
        $photographer = $user->photographer;
        try {
            if (!$photographer) {
                return response()->json(['success' => false, 'message' => 'Fotógrafo não encontrado'], 404);
            }

            $data = $request->validated();

            if ($request->hasFile('coverPhoto')) {
                $image = $request->file('coverPhoto');
                $result = ImageService::saveProfileImageFile($image, $user, 'docs/images/cover/');
                if (isset($result['error'])) {
                    return response()->json(['message' => $result['error']], 400);
                }
                $data['cover'] = $result;
                unset($data['coverPhoto']);
            }

            if ($request->hasFile('profilePhoto')) {
                $image = $request->file('profilePhoto');
                $result = ImageService::saveProfileImageFile($image, $user, 'docs/images/user/perfil');
                if (isset($result['error'])) {
                    return response()->json(['message' => $result['error']], 400);
                }

                $user->perfile_picture = $result;
                $user->save();

            }


            $photographer->update(collect($data)->except(['socialLinks'])->toArray());

            if ($request->filled('socialLinks')) {
                $photographer->syncSocialLinks($request->input('socialLinks'));
            }


            return response()->json(['success' => true, 'message' => 'fotógrafo atualizado com sucesso'], 200);

        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao atualizar o fotógrafo', 'error' => $th->getMessage()], 500);
        }
    }

    public function allPhotographers(Request $request) {
        try {
            $search = $request->get('search');
            $photographers = Photographer::getPhotographersFilter($search);

            return response()->json([
                'success' => true,
                'photographers' => $photographers,
                'total' => $photographers->count()
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao buscar fotógrafos',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function show($id) {
        try {
            $photographer = Photographer::onePhotographer($id);

            if (!$photographer) {
                return response()->json(['message' => 'Fotógrafo não encontrado'], 404);
            }

            $photographer->coverPhoto = $photographer->cover;


            if ($photographer->user) {
                $photographer->user->profilePhoto = $photographer->user->perfile_picture;
            }

            return response()->json(['photographer' => $photographer, ...PhotographerSalesService::getPhotographerBalanceData($photographer->id)], 200);

        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar fotógrafo', 'error' => $th->getMessage()], 500);
        }
    }

    public function showPhotographerById($id) {
        try {
            $photographer = Photographer::onePhotographerById($id);

            if (!$photographer) {
                return response()->json(['message' => 'Fotógrafo não encontrado'], 404);
            }

            $photographer->coverPhoto = $photographer->cover;


            if ($photographer->user) {
                $photographer->user->profilePhoto = $photographer->user->perfile_picture;
            }

            return response()->json(['photographer' => $photographer], 200);

        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar fotógrafo', 'error' => $th->getMessage()], 500);
        }
    }

    public function requestWithdrawal(RequestWithdrawalRquest $request) {
        $user = $request->user();
        $photographer = $user->photographer;

        if (!$photographer) {
            return response()->json(['message' => 'Fotógrafo não encontrado'], 404);
        }

        try {
            $data = $request->validated();

            $balance = PhotographerBalance::getBalanceByPhotographerId($photographer->id);
            $valorLiberado = is_array($balance) ? ($balance['valor_liberado'] ?? 0) : ($balance->valor_liberado ?? 0);

            if ($data['amount'] > $valorLiberado) {
                return response()->json([
                    'message' => 'O valor solicitado excede o valor disponível para saque.'
                ], 422);
            }

            if (in_array($data['pix_key_type'], ['cpf','cnpj']) && empty($data['document'])) {
                $data['document'] = $data['pix_key'];
            }

            $withdrawalRequest = WithdrawalRequest::createRequest($photographer->id, $data);

            return response()->json([
                'message' => 'Solicitação de retirada criada com sucesso',
                'withdrawal_request' => $withdrawalRequest
            ], 201);

        } catch (\Throwable $th) {
            report($th);
            return response()->json([
                'message' => 'Erro ao criar solicitação de retirada',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function getAllWithdrawal() {

        try {
            $withdrawalRequests = WithdrawalRequest::getAllWithdrawalRequests();

            return response()->json([
                'success' => true,
                'withdrawals' => $withdrawalRequests
            ], 200);

        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar solicitações de retirada', 'error' => $th->getMessage()], 500);
        }
    }

    public function getBalance() {
        $data = PaymentService::getAsaasBalance();

        if (!($data['success'] ?? false)) {
            return response()->json($data, 500);
        }

        return response()->json([
            'success' => true,
            'balance' => $data['balance'] ?? 0,
            'processing' => $data['processing'] ?? 0,
            'blocked' => $data['blocked'] ?? 0,
            'transferable' => $data['transferable'] ?? 0,
        ]);
    }

    public function approveWithdrawal(int $id) {
        $wr = WithdrawalRequest::with('photographer.user')->findOrFail($id);

        if ($wr->status !== 'pending') {
            return response()->json(['message' => 'Solicitação já processada.'], 422);
        }

        return DB::transaction(function () use ($wr) {
            $balance = PhotographerBalance::where('photographer_id', $wr->photographer_id)
                ->lockForUpdate()
                ->first();

            if (!$balance) {
                return response()->json(['message' => 'Saldo do fotógrafo não encontrado.'], 404);
            }

            $amount = (float) $wr->amount;

            if ($balance->valor_liberado < $amount) {
                return response()->json(['message' => 'Saldo liberado insuficiente para este saque.'], 422);
            }

            $bal = PaymentService::getAsaasBalance();
            if (!($bal['success'] ?? false)) {
                return response()->json([
                    'message' => 'Não foi possível consultar saldo Asaas.',
                    'detail'  => $bal['error'] ?? null
                ], 502);
            }
            if (($bal['balance'] ?? 0) < $amount) {
                return response()->json(['message' => 'Saldo insuficiente na Asaas para transferir.'], 422);
            }

            $asaasPixType = PixHelper::mapPixTypeToAsaas($wr->pix_key_type);
            $pixKeyNorm   = PixHelper::normalizePixKey($wr->pix_key, $wr->pix_key_type);

            if ($msg = PixHelper::validatePixKey($asaasPixType, $pixKeyNorm)) {
                return response()->json(['message' => $msg], 422);
            }

            $transfer = PaymentService::transferToPix(
                $pixKeyNorm,
                $asaasPixType,
                $amount,
                "Saque fotógrafo #{$wr->photographer_id} (WR {$wr->id})"
            );

            if (!($transfer['success'] ?? false)) {
                return response()->json([
                    'message' => 'Falha ao transferir via Asaas.',
                    'detail'  => $transfer['error'] ?? null,
                    'sent'    => [
                        'pix_key_type' => $asaasPixType,
                        'pix_key_sample' => substr($pixKeyNorm, 0, 4) . '***'
                    ]
                ], 502);
            }

            $t = $transfer['data'] ?? [];

            $wr->update([
                'status'          => 'approved',
                'transfer_id'     => $t['id'] ?? null,
                'transfer_status' => $t['status'] ?? null,
                'transfer_fee'    => isset($t['transferFee']) ? (float)$t['transferFee'] : null,
                'net_value'       => isset($t['netValue']) ? (float)$t['netValue'] : null,
                'transferred_at'  => now(),
            ]);

            $balance->valor_liberado = max(0, $balance->valor_liberado - $amount);
            $balance->save();

            return response()->json(['message' => 'Saque aprovado e transferido com sucesso.', 'withdrawal' => $wr, 'transfer'   => $t,
                'balance'    => [
                    'photographer_id' => $balance->photographer_id,
                    'valor_liberado'  => $balance->valor_liberado,
                ]
            ]);
        });
    }


    public function rejectWithdrawal($id) {
        try {
            $w = WithdrawalRequest::findOrFail($id);

            if ($w->status !== 'pending') {
                return response()->json(['message' => 'Saque já processado.'], 422);
            }

            $w->status = 'rejected';
            $w->save();

            return response()->json([
                'success' => true,
                'message' => 'Saque recusado!',
                'withdrawal' => $w
            ]);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao recusar saque', 'error' => $th->getMessage()], 500);
        }
    }

}
