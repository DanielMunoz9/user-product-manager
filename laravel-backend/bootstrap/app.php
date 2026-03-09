<?php

declare(strict_types=1);

use App\Http\Middleware\CheckRole;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/*
|--------------------------------------------------------------------------
| Bootstrap de la Aplicación (Laravel 11)
|--------------------------------------------------------------------------
|
| En Laravel 11 la configuración de rutas, middleware y manejo de
| excepciones se centraliza en este archivo en lugar de
| RouteServiceProvider / Kernel.php (ambos eliminados en L11).
|
*/

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        // api.php principal de Laravel
        api: __DIR__ . '/../routes/api.php',
        // Rutas adicionales en grupos semánticos
        then: function () {
            Route::middleware('api')
                ->prefix('api/auth')
                ->group(base_path('routes/auth.php'));

            Route::middleware('api')
                ->prefix('api/users')
                ->group(base_path('routes/users.php'));

            Route::middleware('api')
                ->prefix('api/products')
                ->group(base_path('routes/products.php'));
        },
    )
    ->withMiddleware(function (Middleware $middleware) {
        /*
         * Configuración de cookies HTTPOnly para sesiones de API.
         * Sanctum utiliza cookies cifradas para la autenticación stateful.
         */
        $middleware->statefulApi();

        /*
         * Registro del middleware de roles con alias.
         * Uso: ->middleware('role:admin')
         */
        $middleware->alias([
            'role' => CheckRole::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        /*
         * Formatea los errores 404 (ModelNotFoundException) como JSON
         * con la estructura estándar de la API.
         */
        $exceptions->render(function (NotFoundHttpException $e, Request $request) {
            if ($request->is('api/*')) {
                return response()->json([
                    'message' => 'El recurso solicitado no fue encontrado.',
                    'data'    => null,
                ], 404);
            }
        });
    })
    ->create();
