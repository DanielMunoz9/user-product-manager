<?php

declare(strict_types=1);

namespace App\Http\Requests\Purchase;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Request para el proceso de compra de un producto.
 *
 * Requiere que el usuario esté autenticado (cualquier rol).
 */
class StorePurchaseRequest extends FormRequest
{
    /**
     * Cualquier usuario autenticado puede realizar una compra.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Reglas de validación para la compra.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'quantity' => ['required', 'integer', 'min:1', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'quantity.required' => 'La cantidad es obligatoria.',
            'quantity.integer'  => 'La cantidad debe ser un número entero.',
            'quantity.min'      => 'La cantidad mínima es 1.',
            'quantity.max'      => 'La cantidad máxima por compra es 1000.',
        ];
    }
}
