<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RecentActivityRequest extends FormRequest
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
            'description' => 'nullable|string',
            'img' => 'nullable',
            'img.*' => 'file|mimes:jpg,jpeg,png,webp',
            'visibility_home' => 'required|boolean',
            'photographer_id' => 'required|exists:photographers,id'
        ];
    }
}
