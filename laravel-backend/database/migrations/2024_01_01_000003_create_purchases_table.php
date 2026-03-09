<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migración de la tabla purchases.
 *
 * Registra el historial de compras de productos por usuario.
 * Relaciona un usuario con el producto comprado, la cantidad
 * y el precio unitario en el momento de la compra (inmutable).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchases', function (Blueprint $table) {
            $table->id();

            // Relación con el usuario que realizó la compra
            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            // Relación con el producto comprado
            $table->foreignId('product_id')
                ->constrained('products')
                ->cascadeOnDelete();

            // Cantidad comprada en esta transacción
            $table->unsignedInteger('quantity');

            // Precio unitario en el momento de la compra (snapshot)
            $table->decimal('unit_price', 10, 2);

            // Precio total calculado = quantity * unit_price
            $table->decimal('total_price', 12, 2);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchases');
    }
};
