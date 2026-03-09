<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Middleware de verificación de rol.
 *
 * Verifica que el usuario autenticado posea uno de los roles
 * requeridos para acceder al recurso solicitado.
 *
 * Uso en rutas:
 *   ->middleware('role:admin')
 *   ->middleware('role:admin,user')
 */
class CheckRole
{
    /**
     * Procesa la solicitud entrante.
     *
     * @param  Request  $request
     * @param  Closure  $next
     * @param  string   ...$roles Roles permitidos para acceder al recurso.
     * @return Response
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'message' => 'No autenticado.',
                'data'    => null,
            ], 401);
        }

        if (! in_array($user->role, $roles, strict: true)) {
            return response()->json([
                'message' => 'No tienes permisos para realizar esta acción.',
                'data'    => null,
            ], 403);
        }

        return $next($request);
    }
}
