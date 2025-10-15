<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FolderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'path' => 'nullable|string|max:1000',

            'folderable_id' => 'required|integer',
            'folderable_type' => 'required|string|in:App\Models\Album,App\Models\Event',

            'photographer_id' => 'required|exists:photographers,id',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'O nome da pasta é obrigatório.',
            'name.string' => 'O nome da pasta deve ser uma string.',
            'name.max' => 'O nome da pasta não pode ter mais de 255 caracteres.',
            'path.string' => 'O caminho deve ser uma string.',
            'path.max' => 'O caminho não pode ter mais de 1000 caracteres.',
            'folderable_id.required' => 'O ID do álbum ou evento é obrigatório.',
            'folderable_type.required' => 'O tipo (álbum ou evento) é obrigatório.',
            'folderable_type.in' => 'O tipo deve ser "album" ou "event".',
            'photographer_id.required' => 'O ID do fotógrafo é obrigatório.',
            'photographer_id.exists' => 'O fotógrafo selecionado não existe.',
        ];
    }

    public function attributes(): array
    {
        return [
            'name' => 'nome da pasta',
            'path' => 'caminho da pasta',
            'folderable_id' => 'ID do álbum ou evento',
            'folderable_type' => 'tipo (álbum ou evento)',
            'photographer_id' => 'ID do fotógrafo',
        ];
    }
}
