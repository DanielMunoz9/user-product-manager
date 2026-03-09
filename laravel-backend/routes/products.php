<?php

declare(strict_types=1);

use App\Http\Controllers\ProductController;
use App\Http\Controllers\PurchaseController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rutas de Gestión de Productos
|--------------------------------------------------------------------------
|
| Lectura (index, show):      disponible para todos los usuarios autenticados.
| Escritura (store, update, delete): restringida a administradores.
| Compra (purchase):          disponible para todos los usuarios autenticados.
|
| Prefijo : /api/products
|
*/

// Rutas de lectura: cualquier usuario autenticado
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/',           [ProductController::class, 'index'])->name('products.index');
    Route::get('/{product}',  [ProductController::class, 'show'])->name('products.show');

    // Ruta de compra: usuario autenticado, sin restricción de rol
    Route::post('/{product}/purchase', [PurchaseController::class, 'store'])
        ->name('products.purchase');
});

// Rutas de escritura: solo administradores
Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::post('/',            [ProductController::class, 'store'])->name('products.store');
    Route::put('/{product}',    [ProductController::class, 'update'])->name('products.update');
    Route::delete('/{product}', [ProductController::class, 'destroy'])->name('products.destroy');
});
