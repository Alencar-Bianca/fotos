<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class EditUserRequest extends FormRequest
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

        if ($this->isMethod('put') && $this->routeIs('user.update-password')) {
        return [
            'current_password' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ];
    }

    return [
        'name' => 'nullable|string|max:255',
        'surname' => 'nullable|string|max:255',
        'img' => 'nullable|file|mimes:jpg,png|max:9048',
    ];
    }

    public function messages(): array
    {
        return [
            'current_password.required_with' => 'Você deve informar a senha atual para alterar a senha.',
            'password.confirmed' => 'A nova senha e a confirmação não coincidem.',
            'name.string' => 'O nome deve ser uma string.',
            'surname.string' => 'O sobrenome deve ser uma string.',
            'password.required' => 'A senha é obrigatória.',
            'password.min' => 'A senha deve ter pelo menos 8 caracteres.',
            'img.file' => 'A imagem deve ser um arquivo.',
            'img.mimes' => 'A imagem deve ser do tipo: jpg, png.',
            'img.max' => 'A imagem não pode ter mais de 9MB.',
        ];
    }
}
