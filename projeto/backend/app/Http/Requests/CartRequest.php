<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CartRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'user_id' => 'nullable|exists:users,id',
            'temporary_id' => 'nullable|string|max:255|unique:carts,temporary_id',
            'photo_id' => 'nullable|exists:photos,id',
            'album_id' => 'nullable|exists:albums,id',
            'photographer_id' => 'nullable|exists:photographers,id',
            'amount_paid' => 'nullable|numeric|min:1',
        ];
    }

    public function messages(): array
    {
        return [
            'user_id.exists' => 'O usuário selecionado não existe.',
            'temporary_id.unique' => 'Este ID temporário já está em uso.',
            'photo_id.exists' => 'A foto selecionada não existe.',
            'album_id.exists' => 'O álbum selecionado não existe.',
            'photographer_id.exists' => 'O fotógrafo selecionado não existe.',
            'amount_paid.required' => 'O valor pago é obrigatório.',
            'amount_paid.numeric' => 'O valor pago deve ser um número.',
            'amount_paid.min' => 'O valor pago deve ser pelo menos 1.',
        ];
    }
}
