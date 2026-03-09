<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Product;
use App\Repositories\Contracts\ProductRepositoryInterface;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Implementación Eloquent del repositorio de productos.
 *
 * Encapsula todas las consultas relacionadas con el modelo Product,
 * desacoplando la lógica de negocio de la capa de persistencia.
 */
class ProductRepository implements ProductRepositoryInterface
{
    public function __construct(
        private readonly Product $model
    ) {}

    /**
     * Retorna todos los productos paginados, ordenados por nombre.
     *
     * @param  int $perPage
     * @return LengthAwarePaginator
     */
    public function paginate(int $perPage = 15): LengthAwarePaginator
    {
        return $this->model
            ->orderBy('name', 'asc')
            ->paginate($perPage);
    }

    /**
     * Encuentra un producto por su identificador primario.
     *
     * @param  int  $id
     * @return Product
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function findById(int $id): Product
    {
        return $this->model->findOrFail($id);
    }

    /**
     * Crea un nuevo producto en la base de datos.
     *
     * @param  array<string, mixed> $data
     * @return Product
     */
    public function create(array $data): Product
    {
        return $this->model->create($data);
    }

    /**
     * Actualiza los datos de un producto existente.
     *
     * @param  int                  $id
     * @param  array<string, mixed> $data
     * @return Product
     */
    public function update(int $id, array $data): Product
    {
        $product = $this->findById($id);
        $product->update($data);

        return $product->fresh();
    }

    /**
     * Elimina un producto de la base de datos.
     *
     * @param  int  $id
     * @return bool
     */
    public function delete(int $id): bool
    {
        $product = $this->findById($id);

        return (bool) $product->delete();
    }

    /**
     * Reduce el stock de un producto de manera atómica usando decrement.
     *
     * Se utiliza decrement() para evitar condiciones de carrera en
     * entornos con alta concurrencia.
     *
     * @param  int $id
     * @param  int $quantity
     * @return bool
     */
    public function decrementStock(int $id, int $quantity): bool
    {
        return (bool) $this->model
            ->where('id', $id)
            ->where('stock', '>=', $quantity)
            ->decrement('stock', $quantity);
    }
}
