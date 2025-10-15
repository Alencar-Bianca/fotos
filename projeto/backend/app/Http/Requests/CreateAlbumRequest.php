<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateAlbumRequest extends FormRequest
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
            'id' => 'nullable|integer',
            'title' => 'required|string|max:255',
            'category' => 'required|integer',
            'date_local' => 'required|date',
            'initial_time' => 'required',
            'final_time' => 'required',
            'local_address' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'number' => 'required|string|max:20',
            'neighbor' => 'required|string|max:255',
            'city' => 'required|string|max:255',
            'uf' => 'required|string|size:2',
            'description' => 'required|string',
            'cover' => 'nullable',
            'status' => 'nullable',
            'owner_photographer_id' => 'required|exists:photographers,id',
            'event_id' => 'nullable|exists:events,id',
        ];
    }

    public function messages() {
        return [
            'title.required' => 'O título é obrigatório.',
            'title.string' => 'O título deve ser uma string.',
            'title.max' => 'O título deve ter no máximo 255 caracteres.',

            'category.required' => 'A categoria é obrigatória.',
            'category.integer' => 'A categoria deve ser um número inteiro.',

            'date_local.required' => 'A data do evento é obrigatória.',
            'date_local.date' => 'A data do evento deve ser uma data válida.',

            'initial_time.required' => 'O horário inicial é obrigatório.',
            'initial_time.date_format' => 'O horário inicial deve estar no formato HH:mm.',

            'final_time.required' => 'O horário final é obrigatório.',
            'final_time.date_format' => 'O horário final deve estar no formato HH:mm.',
            'final_time.after' => 'O horário final deve ser posterior ao horário inicial.',

            'local_address.required' => 'O local do evento é obrigatório.',
            'local_address.string' => 'O local do evento deve ser uma string.',
            'local_address.max' => 'O local do evento deve ter no máximo 255 caracteres.',

            'address.required' => 'O endereço é obrigatório.',
            'address.string' => 'O endereço deve ser uma string.',
            'address.max' => 'O endereço deve ter no máximo 255 caracteres.',

            'number.required' => 'O número é obrigatório.',
            'number.string' => 'O número deve ser uma string.',
            'number.max' => 'O número deve ter no máximo 20 caracteres.',

            'neighbor.required' => 'O bairro é obrigatório.',
            'neighbor.string' => 'O bairro deve ser uma string.',
            'neighbor.max' => 'O bairro deve ter no máximo 255 caracteres.',

            'city.required' => 'A cidade é obrigatória.',
            'city.string' => 'A cidade deve ser uma string.',
            'city.max' => 'A cidade deve ter no máximo 255 caracteres.',

            'uf.required' => 'A UF é obrigatória.',
            'uf.string' => 'A UF deve ser uma string.',
            'uf.size' => 'A UF deve ter exatamente 2 caracteres.',

            'description.required' => 'A descrição é obrigatória.',
            'description.string' => 'A descrição deve ser uma string.',

            'status.required' => 'O status é obrigatório.',
            'status.in' => 'O status deve ser 1 (público), 2 (em privado) ou 3 (não listado).',

            'owner_photographer_id.required' => 'O fotógrafo responsável é obrigatório.',
            'owner_photographer_id.exists' => 'O fotógrafo responsável selecionado é inválido.',

            'event_id.exists' => 'O evento selecionado é inválido.',
        ];
    }
}
