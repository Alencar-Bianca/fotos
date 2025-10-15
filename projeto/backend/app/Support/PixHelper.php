<?php

namespace App\Support;

class PixHelper
{
    public static function mapPixTypeToAsaas(string $type): string {
        return match (strtolower($type)) {
            'cpf'   => 'CPF',
            'cnpj'  => 'CNPJ',
            'email' => 'EMAIL',
            'phone' => 'PHONE',
            'random', 'evp' => 'EVP',
            default => 'EVP',
        };
    }

    public static function normalizePixKey(string $key, string $type): string {
        $t = strtolower($type);
        $k = trim($key);

        if (in_array($t, ['cpf','cnpj','phone'], true)) {
            $k = preg_replace('/\D+/', '', $k);
        }

        if ($t === 'email') {
            $k = mb_strtolower($k);
        }

        if ($t === 'phone') {
            if (preg_match('/^\d{11}$/', $k)) {
                $k = '55' . $k;
            }
        }

        return $k;
    }

    public static function validatePixKey(string $asaasPixType, string $pixKeyNorm): ?string {
        return match ($asaasPixType) {
            'CPF'   => (strlen($pixKeyNorm) !== 11)  ? 'CPF inválido para chave PIX.' : null,
            'CNPJ'  => (strlen($pixKeyNorm) !== 14)  ? 'CNPJ inválido para chave PIX.' : null,
            'PHONE' => (!preg_match('/^55\d{10,11}$/', $pixKeyNorm)) ? 'Telefone PIX inválido (use 55DDDNUMERO).' : null,
            default => null,
        };
    }
}
