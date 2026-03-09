<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\User\StoreUserRequest;
use App\Http\Requests\User\UpdateUserRequest;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Controlador de gestión de usuarios.
 *
 * Expone el CRUD completo de usuarios. Todos los endpoints
 * requieren autenticación y rol ADMIN (aplicado a nivel de ruta).
 */
class UserController extends Controller
{
    public function __construct(
        private readonly UserService $userService,
    ) {}

    /**
     * Lista todos los usuarios paginados.
     *
     * GET /api/users
     *
     * @param  Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = (int) $request->query('per_page', 15);
        $users   = $this->userService->list($perPage);

        return response()->json([
            'message' => 'Usuarios obtenidos correctamente.',
            'data'    => $users,
        ]);
    }

    /**
     * Muestra el detalle de un usuario específico.
     *
     * GET /api/users/{id}
     *
     * @param  int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        $user = $this->userService->findById($id);

        return response()->json([
            'message' => 'Usuario obtenido correctamente.',
            'data'    => $user,
        ]);
    }

    /**
     * Crea un nuevo usuario en el sistema.
     *
     * POST /api/users
     *
     * @param  StoreUserRequest $request
     * @return JsonResponse
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = $this->userService->create($request->validated());

        return response()->json([
            'message' => 'Usuario creado exitosamente.',
            'data'    => $user,
        ], 201);
    }

    /**
     * Actualiza los datos de un usuario existente.
     *
     * PUT /api/users/{id}
     *
     * @param  UpdateUserRequest $request
     * @param  int               $id
     * @return JsonResponse
     */
    public function update(UpdateUserRequest $request, int $id): JsonResponse
    {
        $user = $this->userService->update($id, $request->validated());

        return response()->json([
            'message' => 'Usuario actualizado correctamente.',
            'data'    => $user,
        ]);
    }

    /**
     * Elimina un usuario del sistema.
     *
     * DELETE /api/users/{id}
     *
     * @param  int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        $this->userService->delete($id);

        return response()->json([
            'message' => 'Usuario eliminado correctamente.',
            'data'    => null,
        ]);
    }
}
