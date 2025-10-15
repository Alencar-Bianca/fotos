<?php

namespace App\Traits;

use Error;

trait Masks
{
    public function cepMask(string $cep)
    {
        $cep = preg_replace('/\D/', '', $cep);

        if (strlen($cep) === 8) {
            return preg_replace('/(\d{5})(\d{3})/', '$1-$2', $cep);
        }

        throw new Error('CEP inválido');
    }

    public function phoneMask(string $phone)
    {
        $str = preg_replace('/\D/', '', $phone);

        if (strlen($str) === 11) {
            return preg_replace('/(\d{2})(\d{5})(\d{4})/', '($1) $2-$3', $str);
        }

        if (strlen($str) === 10) {
            return preg_replace('/(\d{2})(\d{4})(\d{4})/', '($1) $2-$3', $str);
        }

        throw new Error('Telefone inválido');
    }

    public function documentMask(string $document)
    {
        $str = preg_replace('/\D/', '', $document);

        if (strlen($str) === 11) {
            return preg_replace('/(\d{3})(\d{3})(\d{3})(\d{2})/', '$1.$2.$3-$4', $str);
        }

        if (strlen($str) === 14) {
            return preg_replace('/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/', '$1.$2.$3/$4-$5', $str);
        }

        throw new Error('Documento inválido');
    }
}
