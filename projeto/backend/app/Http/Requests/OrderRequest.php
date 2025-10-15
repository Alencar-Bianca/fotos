<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OrderRequest extends FormRequest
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
            'name' => 'required|string|max:255',
            'surname' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'cpf_cnpj' => 'required',
            'card_holder_name' => 'nullable',
            'card_number' => 'nullable',
            'card_expiry_month' => 'nullable',
            'card_expiry_year' => 'nullable',
            'card_ccv' => 'nullable',
            'email' => 'required|email',
            'payment_method' => 'required|in:pix,credit_card',
            'photo_id' => 'nullable|exists:photos,id',
            'album_id' => 'nullable|exists:albums,id',
            'folder_id' => 'nullable|exists:albums,id',
            'photographer_id' => 'nullable|exists:photographers,id',
            'user_id' => 'nullable|exists:users,id',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'O nome é obrigatório.',
            'surname.required' => 'O sobrenome é obrigatório.',
            'phone.required' => 'O telefone é obrigatório.',
            'email.required' => 'O email é obrigatório.',
            'photo_id.exists' => 'A foto selecionada não existe.',
            'album_id.exists' => 'O álbum selecionado não existe.',
            'folder_id.exists' => 'A pasta selecionada não existe.',
            'photographer_id.required' => 'O fotógrafo é obrigatório.',
            'photographer_id.exists' => 'O fotógrafo selecionado não existe.',
        ];
    }
}
