<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Implementación Eloquent del repositorio de usuarios.
 *
 * Encapsula todas las consultas relacionadas con el modelo User,
 * desacoplando la lógica de negocio de la capa de persistencia.
 */
class UserRepository implements UserRepositoryInterface
{
    public function __construct(
        private readonly User $model
    ) {}

    /**
     * Retorna todos los usuarios paginados, ordenados por fecha de creación.
     *
     * @param  int $perPage
     * @return LengthAwarePaginator
     */
    public function paginate(int $perPage = 15): LengthAwarePaginator
    {
        return $this->model
            ->select(['id', 'name', 'email', 'role', 'created_at', 'updated_at'])
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    /**
     * Encuentra un usuario por su identificador primario.
     *
     * @param  int  $id
     * @return User
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function findById(int $id): User
    {
        return $this->model->findOrFail($id);
    }

    /**
     * Encuentra un usuario por su email.
     *
     * @param  string $email
     * @return User|null
     */
    public function findByEmail(string $email): ?User
    {
        return $this->model->where('email', $email)->first();
    }

    /**
     * Crea un nuevo usuario en la base de datos.
     *
     * @param  array<string, mixed> $data
     * @return User
     */
    public function create(array $data): User
    {
        return $this->model->create($data);
    }

    /**
     * Actualiza los datos de un usuario existente.
     *
     * @param  int                  $id
     * @param  array<string, mixed> $data
     * @return User
     */
    public function update(int $id, array $data): User
    {
        $user = $this->findById($id);
        $user->update($data);

        return $user->fresh();
    }

    /**
     * Elimina un usuario de la base de datos.
     *
     * @param  int  $id
     * @return bool
     */
    public function delete(int $id): bool
    {
        $user = $this->findById($id);

        return (bool) $user->delete();
    }

    /**
     * Cuenta el total de usuarios registrados.
     *
     * @return int
     */
    public function count(): int
    {
        return $this->model->count();
    }
}
