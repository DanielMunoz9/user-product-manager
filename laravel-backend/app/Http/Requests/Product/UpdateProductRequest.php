<?php

declare(strict_types=1);

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Request para la actualización de productos.
 *
 * Requiere rol ADMIN. Todos los campos son opcionales.
 */
class UpdateProductRequest extends FormRequest
{
    /**
     * Solo los administradores pueden actualizar productos.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Reglas de validación para la actualización de productos.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name'        => ['sometimes', 'string', 'min:2', 'max:255'],
            'category'    => ['sometimes', 'string', 'min:2', 'max:100'],
            'description' => ['sometimes', 'string', 'min:10', 'max:2000'],
            'price'       => ['sometimes', 'numeric', 'min:0.01', 'max:9999999.99'],
            'stock'       => ['sometimes', 'integer', 'min:0'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'price.numeric' => 'El precio debe ser un valor numérico.',
            'price.min'     => 'El precio debe ser mayor a 0.',
            'stock.integer' => 'El stock debe ser un número entero.',
            'stock.min'     => 'El stock no puede ser negativo.',
        ];
    }
}
