<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PhotographerRequest extends FormRequest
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
    public function rules(): array {
        return [
            'about' => ['nullable', 'string', 'max:2000'],
            'state' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'rating' => ['nullable', 'numeric', 'min:0', 'max:5'],
            'coverPhoto' => ['nullable', 'file'],
            'profilePhoto' => ['nullable', 'file'],
            'socialLinks' => ['nullable'],
            'url' => ['nullable', 'string'],
            'platform' => ['nullable', 'string'],
        ];
    }

    public function messages(): array {
        return [
            'about.string' => 'O campo "Sobre" deve ser uma string.',
            'about.max' => 'O campo "Sobre" não pode ter mais de 2000 caracteres.',
            'state.string' => 'O campo "Estado" deve ser uma string.',
            'state.max' => 'O campo "Estado" não pode ter mais de 255 caracteres.',
            'city.string' => 'O campo "Cidade" deve ser uma string.',
            'city.max' => 'O campo "Cidade" não pode ter mais de 255 caracteres.',
            'rating.numeric' => 'O campo "Avaliação" deve ser um número.',
            'rating.min' => 'O campo "Avaliação" deve ser no mínimo 0.',
            'rating.max' => 'O campo "Avaliação" deve ser no máximo 5.',
            'img.string' => 'O campo "Capa" deve ser uma string.',
            'img.regex' => 'O campo "Capa" deve ser uma imagem válida, codificada em base64, nos formatos: jpeg, png, jpg, gif, svg.',
            'img.max' => 'O campo "Capa" não pode ter mais de 2MB.',
            'url.string' => 'O campo "URL" deve ser uma string.',
            'url.max' => 'O campo "URL" não pode ter mais de 255 caracteres.',
            'platform.string' => 'O campo "Plataforma" deve ser uma string.',
            'platform.max' => 'O campo "Plataforma" não pode ter mais de 255 caracteres.',
        ];
    }
}
