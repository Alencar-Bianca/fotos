<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class EventRequest extends FormRequest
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
            'cover' => 'nullable',
            'title' => 'required|string|max:255',
            'category' => 'required',
            'description' => 'required|string',
            'img' => ['nullable'],
            'city' => 'required|string|max:255',
            'state' => 'required|string|max:255',
            'date' => 'required|date',
            'initial_time' => 'required',
            'final_time' => 'required',
            'number_vacancies' => 'required|integer|min:1',
            'price' => 'required|min:1',
            'multiple_discounts' => 'nullable',
            'discounts' => 'nullable',
            'my_commission' => 'nullable',
            'photographer_id' => 'required|exists:photographers,id',
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'O título é obrigatório.',
            'title.string' => 'O título deve ser um texto.',
            'cover.image' => 'A imagem de capa deve ser um arquivo de imagem válido.',
            'cover.mimes' => 'A imagem de capa deve estar no formato JPG, JPEG ou PNG.',
            'cover.max' => 'A imagem de capa não pode ter mais de 2MB.',
            'city.required' => 'A cidade é obrigatória.',
            'state.required' => 'O estado é obrigatório.',
            'date.required' => 'A data é obrigatória.',
            'date.date' => 'Informe uma data válida.',
            'initial_time.required' => 'O horário inicial é obrigatório.',
            'initial_time.date_format' => 'O horário inicial deve estar no formato HH:MM.',
            'final_time.required' => 'O horário final é obrigatório.',
            'final_time.date_format' => 'O horário final deve estar no formato HH:MM.',
            'final_time.after' => 'O horário final deve ser após o horário inicial.',
            'number_vacancies.required' => 'O número de vagas é obrigatório.',
            'number_vacancies.integer' => 'O número de vagas deve ser um número inteiro.',
            'number_vacancies.min' => 'O número de vagas deve ser no mínimo 1.',
            'photographer_id.required' => 'O fotógrafo é obrigatório.',
            'photographer_id.exists' => 'O fotógrafo selecionado é inválido.',
        ];
    }
}
