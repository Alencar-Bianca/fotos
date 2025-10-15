<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PhotoRequest extends FormRequest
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
            'img' => ['required'],
            'img.*' => ['required'],
            'file_path' => 'nullable|string|max:255',
            'title' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'price' => 'nullable|numeric|min:0|max:99999999.99',
            'photographer_id' => 'required|exists:users,id',
            'album_id' => 'required|exists:albums,id',
            'folder_id' => 'nullable|exists:folders,id',
        ];
    }

     public function messages(): array {
        return [
            'img.*.file' => 'O arquivo deve ser um arquivo válido.',
            'img.*.mimes' => 'O arquivo deve ser do tipo: jpeg, png, jpg, webp.',

            'file_path.required' => 'O campo de caminho do arquivo é obrigatório.',
            'file_path.string' => 'O caminho do arquivo deve ser uma string.',
            'file_path.max' => 'O caminho do arquivo não pode ter mais que 255 caracteres.',

            'title.string' => 'O título deve ser uma string.',
            'title.max' => 'O título não pode ter mais que 255 caracteres.',

            'description.string' => 'A descrição deve ser um texto.',

            'price.numeric' => 'O preço deve ser um número.',
            'price.min' => 'O preço não pode ser negativo.',
            'price.max' => 'O preço excede o valor máximo permitido.',

            'photographer_id.required' => 'O fotógrafo é obrigatório.',
            'photographer_id.exists' => 'O fotógrafo selecionado é inválido.',

            'album_id.required' => 'O álbum é obrigatório.',
            'album_id.exists' => 'O álbum selecionado é inválido.',

            'folder_id.exists' => 'A pasta selecionada é inválida.',
        ];
    }
}
