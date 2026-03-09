<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;

/**
 * Servicio de gestión de usuarios.
 *
 * Contiene la lógica de negocio para operaciones CRUD sobre usuarios.
 * Sólo accesible por administradores (controlado a nivel de middleware).
 */
class UserService
{
    public function __construct(
        private readonly UserRepositoryInterface $userRepository,
    ) {}

    /**
     * Lista todos los usuarios del sistema de forma paginada.
     *
     * @param  int $perPage Elementos por página.
     * @return LengthAwarePaginator
     */
    public function list(int $perPage = 15): LengthAwarePaginator
    {
        return $this->userRepository->paginate($perPage);
    }

    /**
     * Encuentra un usuario por su ID.
     *
     * @param  int  $id
     * @return User
     */
    public function findById(int $id): User
    {
        return $this->userRepository->findById($id);
    }

    /**
     * Crea un nuevo usuario con rol asignado explícitamente.
     *
     * Este método es utilizado por administradores, por lo que permite
     * asignar cualquier rol válido.
     *
     * @param  array<string, mixed> $data Datos validados del request.
     * @return User
     */
    public function create(array $data): User
    {
        return $this->userRepository->create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => $data['password'],
            'role'     => $data['role'] ?? User::ROLE_USER,
        ]);
    }

    /**
     * Actualiza los datos de un usuario existente.
     *
     * Si se incluye una nueva contraseña, se actualiza;
     * de lo contrario se omite el campo password del update.
     *
     * @param  int                  $id
     * @param  array<string, mixed> $data Datos validados del request.
     * @return User
     */
    public function update(int $id, array $data): User
    {
        $payload = array_filter([
            'name'     => $data['name']     ?? null,
            'email'    => $data['email']    ?? null,
            'role'     => $data['role']     ?? null,
            'password' => isset($data['password']) ? $data['password'] : null,
        ], fn ($value) => $value !== null);

        return $this->userRepository->update($id, $payload);
    }

    /**
     * Elimina un usuario del sistema.
     *
     * @param  int  $id
     * @return bool
     */
    public function delete(int $id): bool
    {
        return $this->userRepository->delete($id);
    }
}
