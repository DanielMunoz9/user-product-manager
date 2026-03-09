<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Purchase\StorePurchaseRequest;
use App\Services\PurchaseService;
use Illuminate\Http\JsonResponse;

/**
 * Controlador de compras.
 *
 * Expone el endpoint para que usuarios autenticados realicen
 * la adquisición de productos del catálogo.
 */
class PurchaseController extends Controller
{
    public function __construct(
        private readonly PurchaseService $purchaseService,
    ) {}

    /**
     * Procesa la compra de un producto.
     *
     * POST /api/products/{id}/purchase
     * Requiere autenticación de usuario.
     *
     * @param  StorePurchaseRequest $request
     * @param  int                  $productId
     * @return JsonResponse
     */
    public function store(StorePurchaseRequest $request, int $productId): JsonResponse
    {
        $result = $this->purchaseService->purchase(
            $productId,
            $request->integer('quantity'),
        );

        return response()->json([
            'message' => 'Compra realizada exitosamente.',
            'data'    => [
                'product'         => [
                    'id'    => $result['product']->id,
                    'name'  => $result['product']->name,
                    'price' => $result['product']->price,
                ],
                'quantity'        => $result['quantity'],
                'unit_price'      => (float) $result['unit_price'],
                'total_price'     => (float) $result['total_price'],
                'remaining_stock' => $result['remaining_stock'],
            ],
        ], 201, [], JSON_PRESERVE_ZERO_FRACTION);
    }
}
