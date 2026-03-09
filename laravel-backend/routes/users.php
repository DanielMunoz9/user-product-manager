<?php

declare(strict_types=1);

use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rutas de Gestión de Usuarios
|--------------------------------------------------------------------------
|
| Todos los endpoints de este archivo requieren:
|   1. Autenticación activa (auth:sanctum)
|   2. Rol de administrador (role:admin)
|
| Prefijo : /api/users
|
*/

Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/',         [UserController::class, 'index'])->name('users.index');
    Route::post('/',        [UserController::class, 'store'])->name('users.store');
    Route::get('/{user}',   [UserController::class, 'show'])->name('users.show');
    Route::put('/{user}',   [UserController::class, 'update'])->name('users.update');
    Route::delete('/{user}',[UserController::class, 'destroy'])->name('users.destroy');
});
