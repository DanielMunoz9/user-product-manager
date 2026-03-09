<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Product;
use App\Repositories\Contracts\ProductRepositoryInterface;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Servicio de gestión de productos.
 *
 * Contiene la lógica de negocio para operaciones CRUD sobre el catálogo
 * de productos. La creación, edición y eliminación requieren rol ADMIN.
 */
class ProductService
{
    public function __construct(
        private readonly ProductRepositoryInterface $productRepository,
    ) {}

    /**
     * Lista todos los productos del catálogo de forma paginada.
     *
     * @param  int $perPage Elementos por página.
     * @return LengthAwarePaginator
     */
    public function list(int $perPage = 15): LengthAwarePaginator
    {
        return $this->productRepository->paginate($perPage);
    }

    /**
     * Encuentra un producto por su ID.
     *
     * @param  int  $id
     * @return Product
     */
    public function findById(int $id): Product
    {
        return $this->productRepository->findById($id);
    }

    /**
     * Crea un nuevo producto en el catálogo.
     *
     * @param  array<string, mixed> $data Datos validados del request.
     * @return Product
     */
    public function create(array $data): Product
    {
        return $this->productRepository->create([
            'name'        => $data['name'],
            'category'    => $data['category'],
            'description' => $data['description'],
            'price'       => $data['price'],
            'stock'       => $data['stock'],
        ]);
    }

    /**
     * Actualiza los datos de un producto existente.
     *
     * @param  int                  $id
     * @param  array<string, mixed> $data Datos validados del request.
     * @return Product
     */
    public function update(int $id, array $data): Product
    {
        return $this->productRepository->update($id, $data);
    }

    /**
     * Elimina un producto del catálogo.
     *
     * @param  int  $id
     * @return bool
     */
    public function delete(int $id): bool
    {
        return $this->productRepository->delete($id);
    }
}
