<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Contrato del repositorio de usuarios.
 *
 * Define las operaciones de persistencia disponibles para el modelo User.
 */
interface UserRepositoryInterface
{
    /**
     * Retorna todos los usuarios paginados.
     *
     * @param  int $perPage
     * @return LengthAwarePaginator
     */
    public function paginate(int $perPage = 15): LengthAwarePaginator;

    /**
     * Encuentra un usuario por su identificador primario.
     *
     * @param  int  $id
     * @return User
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function findById(int $id): User;

    /**
     * Encuentra un usuario por su email.
     *
     * @param  string $email
     * @return User|null
     */
    public function findByEmail(string $email): ?User;

    /**
     * Crea un nuevo usuario en la base de datos.
     *
     * @param  array<string, mixed> $data
     * @return User
     */
    public function create(array $data): User;

    /**
     * Actualiza los datos de un usuario existente.
     *
     * @param  int                  $id
     * @param  array<string, mixed> $data
     * @return User
     */
    public function update(int $id, array $data): User;

    /**
     * Elimina un usuario de la base de datos.
     *
     * @param  int  $id
     * @return bool
     */
    public function delete(int $id): bool;

    /**
     * Cuenta el total de usuarios registrados.
     *
     * @return int
     */
    public function count(): int;
}
