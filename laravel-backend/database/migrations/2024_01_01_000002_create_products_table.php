<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migración de la tabla products.
 *
 * Crea la estructura del catálogo de productos con control de stock.
 * El campo price utiliza DECIMAL para evitar errores de punto flotante.
 * El campo category permite clasificar los productos por tipo.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name', 255);
            $table->string('category', 100);
            $table->text('description');

            // DECIMAL(10, 2): máximo 99,999,999.99
            $table->decimal('price', 10, 2);

            // Stock no puede ser negativo
            $table->unsignedInteger('stock')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
