<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PhotoDiscounts extends FormRequest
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

    protected function prepareForValidation(): void {
        $this->merge([
            'multiple_discounts' => filter_var($this->multiple_discounts, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE),
        ]);
    }

    public function rules(): array {
         return [
            'album_id' => 'required|integer|exists:albums,id',
            'price' => 'required|numeric',
            'multiple_discounts' => 'required|boolean',
            'discounts' => 'required_if:multiple_discounts,true,1|array',
            'discounts.*.min_quantity' => 'required|integer|min:1',
            'discounts.*.discount_percent' => 'required|numeric|min:0|max:100',
        ];
    }

    public function messages(): array {
        return [
            'price.required' => 'O preço é obrigatório.',
            'price.numeric' => 'O preço deve ser um número.',
            'multiple_discounts.required' => 'A opção de múltiplos descontos é obrigatória.',
            'multiple_discounts.boolean' => 'A opção de múltiplos descontos deve ser verdadeiro ou falso.',
            'album_id.required' => 'O ID do álbum é obrigatório.',
            'album_id.exists' => 'O álbum selecionado não existe.',
            'discounts.required_if' => 'Os descontos são obrigatórios quando múltiplos descontos estão habilitados.',
            'discounts.array' => 'Os descontos devem ser um array.',
            'discounts.*.min_quantity.required' => 'A quantidade mínima é obrigatória para cada desconto.',
            'discounts.*.min_quantity.integer' => 'A quantidade mínima deve ser um número inteiro.',
            'discounts.*.min_quantity.min' => 'A quantidade mínima deve ser pelo menos 1.',
            'discounts.*.discount_percent.required' => 'O percentual de desconto é obrigatório para cada desconto.',
            'discounts.*.discount_percent.numeric' => 'O percentual de desconto deve ser um número.',
            'discounts.*.discount_percent.min' => 'O percentual de desconto não pode ser negativo.',
            'discounts.*.discount_percent.max' => 'O percentual de desconto não pode exceder 100%.',
        ];
    }
    public function attributes(): array {
        return [
            'price' => 'preço',
            'multiple_discounts' => 'múltiplos descontos',
            'album_id' => 'álbum',
            'discounts' => 'descontos',
            'discounts.*.min_quantity' => 'quantidade mínima',
            'discounts.*.discount_percent' => 'percentual de desconto',
        ];
    }
}
