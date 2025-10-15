<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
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
            'email' => ['email', 'required', 'max:255', 'unique:App\Models\User,email'],
            'password' => ['required', 'min:6'],
            'name' => ['required'],
            'surname' => ['required'],
            'role' => ['nullable', 'integer', 'in:1,2,3'],
        ];
    }

    /**
     * Get the error messages for the defined validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.required' => 'Email é obrigatório',
            'email.email' => 'Email inválido',
            'email.max' => 'Email não deve ser maior que 255 caracteres',
            'email.unique' => 'Email já cadastrado',
            'password.required' => 'Senha é obrigatório',
            'password.min' => 'Senha deve ter no minímo 6 caracteres',
            'name.required' => 'Nome ou razão social é obrigatório',
        ];
    }
}
