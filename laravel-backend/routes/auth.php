<?php

declare(strict_types=1);

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rutas de Autenticación
|--------------------------------------------------------------------------
|
| Estas rutas gestionan el ciclo de vida de la sesión del usuario:
| registro, inicio de sesión, cierre de sesión y perfil.
|
| Prefijo : /api/auth
| Middleware: sanctum / web session
|
*/

// Endpoints públicos: no requieren autenticación previa
Route::post('/register', [AuthController::class, 'register'])->name('auth.register');
Route::post('/login',    [AuthController::class, 'login'])->name('auth.login');

// Endpoints protegidos: requieren sesión activa
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('auth.logout');
    Route::get('/me',      [AuthController::class, 'me'])->name('auth.me');
});
