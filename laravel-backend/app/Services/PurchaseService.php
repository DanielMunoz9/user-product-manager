<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Product;
use App\Repositories\Contracts\ProductRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Servicio de compra de productos.
 *
 * Gestiona el proceso de adquisición de un producto, verificando
 * disponibilidad de stock y realizando la reducción de manera atómica
 * dentro de una transacción de base de datos.
 */
class PurchaseService
{
    public function __construct(
        private readonly ProductRepositoryInterface $productRepository,
    ) {}

    /**
     * Procesa la compra de un producto.
     *
     * Pasos del proceso:
     * 1. Recuperar el producto de la base de datos.
     * 2. Verificar que el stock sea suficiente.
     * 3. Reducir el stock de forma atómica.
     * 4. Retornar el resultado de la operación.
     *
     * @param  int $productId Identificador del producto a comprar.
     * @param  int $quantity  Cantidad solicitada.
     * @return array{
     *     product: Product,
     *     quantity: int,
     *     unit_price: float,
     *     total_price: float,
     *     remaining_stock: int
     * }
     * @throws ValidationException Si el stock es insuficiente.
     * @throws \Throwable Si falla la transacción.
     */
    public function purchase(int $productId, int $quantity): array
    {
        return DB::transaction(function () use ($productId, $quantity) {
            // Bloquea el registro con FOR UPDATE para evitar condiciones de carrera.
            $product = Product::lockForUpdate()->findOrFail($productId);

            if (! $product->hasStock($quantity)) {
                throw ValidationException::withMessages([
                    'quantity' => [
                        "Stock insuficiente. Disponible: {$product->stock}, solicitado: {$quantity}.",
                    ],
                ]);
            }

            $decremented = $this->productRepository->decrementStock($productId, $quantity);

            if (! $decremented) {
                throw ValidationException::withMessages([
                    'quantity' => ['No fue posible completar la compra. Intente nuevamente.'],
                ]);
            }

            $product->refresh();

            return [
                'product'         => $product,
                'quantity'        => $quantity,
                'unit_price'      => (float) $product->price,
                'total_price'     => round((float) $product->price * $quantity, 2),
                'remaining_stock' => $product->stock,
            ];
        });
    }
}
