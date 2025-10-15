<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class ValidatePhone implements ValidationRule
{
    /**
     * Run the validation rule.
     *
     * @param  \Closure(string, ?string=): \Illuminate\Translation\PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $num = preg_replace('/\D/', '', $value);

        if (!preg_match('/^(\d{10}|\d{11})$/', $num)) {
            $fail("O campo $attribute não é um número de telefone válido.");
        }
    }
}
