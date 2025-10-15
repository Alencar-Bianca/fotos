<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RequestEventRequest extends FormRequest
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
            'event_id' => 'required|exists:events,id',
            'photographer_id' => 'required|exists:photographers,id',
        ];
    }

    public function messages(): array {
        return [
            'event_id.required' => 'O campo event_id é obrigatório.',
            'event_id.exists' => 'O evento informado não existe.',
            'photographer_id.required' => 'O campo photographer_id é obrigatório.',
            'photographer_id.exists' => 'O fotógrafo informado não existe.',
        ];
    }
}
