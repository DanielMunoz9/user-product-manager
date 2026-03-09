<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Controlador de gestión de productos.
 *
 * Expone el CRUD completo del catálogo de productos.
 * Las operaciones de escritura requieren rol ADMIN.
 * La lectura está disponible para usuarios autenticados.
 */
class ProductController extends Controller
{
    public function __construct(
        private readonly ProductService $productService,
    ) {}

    /**
     * Lista todos los productos del catálogo paginados.
     *
     * GET /api/products
     *
     * @param  Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $perPage  = (int) $request->query('per_page', 15);
        $products = $this->productService->list($perPage);

        return response()->json([
            'message' => 'Productos obtenidos correctamente.',
            'data'    => $products,
        ]);
    }

    /**
     * Muestra el detalle de un producto específico.
     *
     * GET /api/products/{id}
     *
     * @param  int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        $product = $this->productService->findById($id);

        return response()->json([
            'message' => 'Producto obtenido correctamente.',
            'data'    => $product,
        ]);
    }

    /**
     * Crea un nuevo producto en el catálogo.
     *
     * POST /api/products
     * Requiere rol: ADMIN
     *
     * @param  StoreProductRequest $request
     * @return JsonResponse
     */
    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = $this->productService->create($request->validated());

        return response()->json([
            'message' => 'Producto creado exitosamente.',
            'data'    => $product,
        ], 201);
    }

    /**
     * Actualiza los datos de un producto existente.
     *
     * PUT /api/products/{id}
     * Requiere rol: ADMIN
     *
     * @param  UpdateProductRequest $request
     * @param  int                  $id
     * @return JsonResponse
     */
    public function update(UpdateProductRequest $request, int $id): JsonResponse
    {
        $product = $this->productService->update($id, $request->validated());

        return response()->json([
            'message' => 'Producto actualizado correctamente.',
            'data'    => $product,
        ]);
    }

    /**
     * Elimina un producto del catálogo.
     *
     * DELETE /api/products/{id}
     * Requiere rol: ADMIN
     *
     * @param  int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        $this->productService->delete($id);

        return response()->json([
            'message' => 'Producto eliminado correctamente.',
            'data'    => null,
        ]);
    }
}
