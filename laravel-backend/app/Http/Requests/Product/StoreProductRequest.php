<?php

declare(strict_types=1);

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Request para la creación de productos.
 *
 * Requiere rol ADMIN para ser autorizado.
 */
class StoreProductRequest extends FormRequest
{
    /**
     * Solo los administradores pueden crear productos.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Reglas de validación para la creación de productos.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name'        => ['required', 'string', 'min:2', 'max:255'],
            'category'    => ['required', 'string', 'min:2', 'max:100'],
            'description' => ['required', 'string', 'min:10', 'max:2000'],
            'price'       => ['required', 'numeric', 'min:0.01', 'max:9999999.99'],
            'stock'       => ['required', 'integer', 'min:0'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required'        => 'El nombre del producto es obligatorio.',
            'category.required'    => 'La categoría del producto es obligatoria.',
            'description.required' => 'La descripción del producto es obligatoria.',
            'price.required'       => 'El precio es obligatorio.',
            'price.numeric'        => 'El precio debe ser un valor numérico.',
            'price.min'            => 'El precio debe ser mayor a 0.',
            'stock.required'       => 'El stock es obligatorio.',
            'stock.integer'        => 'El stock debe ser un número entero.',
            'stock.min'            => 'El stock no puede ser negativo.',
        ];
    }
}
