<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RequestWithdrawalRquest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'amount'        => ['required','numeric','min:50','max:5000'],
            'name'          => ['required','string','max:255'],
            'document'      => ['nullable','string','max:255'],
            'pix_key_type'  => ['required', Rule::in(['cpf','cnpj','email','phone'])],
            'pix_key'       => ['required','string','max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'amount.required'       => 'O valor é obrigatório.',
            'amount.numeric'        => 'O valor deve ser numérico.',
            'amount.min'            => 'O valor mínimo é de R$ 50,00.',
            'amount.max'            => 'O valor máximo é de R$ 5.000,00.',
            'name.required'         => 'O nome é obrigatório.',
            'pix_key_type.required' => 'O tipo de chave PIX é obrigatório.',
            'pix_key_type.in'       => 'O tipo de chave PIX deve ser cpf, cnpj, email ou phone.',
            'pix_key.required'      => 'A chave PIX é obrigatória.',
        ];
    }

    public function attributes(): array
    {
        return [
            'amount'       => 'valor',
            'name'         => 'nome',
            'document'     => 'documento',
            'pix_key_type' => 'tipo de chave PIX',
            'pix_key'      => 'chave PIX',
        ];
    }
}
