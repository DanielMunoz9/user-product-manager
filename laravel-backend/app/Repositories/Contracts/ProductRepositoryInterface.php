<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\Models\Product;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Contrato del repositorio de productos.
 *
 * Define las operaciones de persistencia disponibles para el modelo Product.
 */
interface ProductRepositoryInterface
{
    /**
     * Retorna todos los productos paginados.
     *
     * @param  int $perPage
     * @return LengthAwarePaginator
     */
    public function paginate(int $perPage = 15): LengthAwarePaginator;

    /**
     * Encuentra un producto por su identificador primario.
     *
     * @param  int  $id
     * @return Product
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function findById(int $id): Product;

    /**
     * Crea un nuevo producto en la base de datos.
     *
     * @param  array<string, mixed> $data
     * @return Product
     */
    public function create(array $data): Product;

    /**
     * Actualiza los datos de un producto existente.
     *
     * @param  int                  $id
     * @param  array<string, mixed> $data
     * @return Product
     */
    public function update(int $id, array $data): Product;

    /**
     * Elimina un producto de la base de datos.
     *
     * @param  int  $id
     * @return bool
     */
    public function delete(int $id): bool;

    /**
     * Reduce el stock de un producto de manera atómica.
     *
     * @param  int $id
     * @param  int $quantity
     * @return bool
     */
    public function decrementStock(int $id, int $quantity): bool;
}
