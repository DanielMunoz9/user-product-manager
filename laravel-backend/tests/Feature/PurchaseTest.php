<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Pruebas del módulo de compras.
 *
 * Cubre el flujo de compra, validación de stock
 * y control de acceso.
 */
class PurchaseTest extends TestCase
{
    use RefreshDatabase;

    // -------------------------------------------------------
    // COMPRA EXITOSA
    // -------------------------------------------------------

    /**
     * Un usuario autenticado puede comprar un producto con stock suficiente.
     */
    public function test_authenticated_user_can_purchase_product(): void
    {
        $user    = User::factory()->create(['role' => 'user']);
        $product = Product::factory()->create(['stock' => 10, 'price' => 50.00]);

        $response = $this->actingAs($user)
            ->postJson("/api/products/{$product->id}/purchase", ['quantity' => 3]);

        $response->assertStatus(201)
            ->assertJsonPath('data.quantity', 3)
            ->assertJsonPath('data.total_price', 150.0)
            ->assertJsonPath('data.remaining_stock', 7);

        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock' => 7]);
    }

    // -------------------------------------------------------
    // STOCK INSUFICIENTE
    // -------------------------------------------------------

    /**
     * La compra falla si el stock es insuficiente.
     */
    public function test_purchase_fails_when_stock_is_insufficient(): void
    {
        $user    = User::factory()->create();
        $product = Product::factory()->create(['stock' => 2]);

        $this->actingAs($user)
            ->postJson("/api/products/{$product->id}/purchase", ['quantity' => 10])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['quantity']);
    }

    /**
     * La compra falla si el stock es cero.
     */
    public function test_purchase_fails_when_stock_is_zero(): void
    {
        $user    = User::factory()->create();
        $product = Product::factory()->create(['stock' => 0]);

        $this->actingAs($user)
            ->postJson("/api/products/{$product->id}/purchase", ['quantity' => 1])
            ->assertStatus(422);
    }

    // -------------------------------------------------------
    // AUTENTICACIÓN
    // -------------------------------------------------------

    /**
     * Un usuario no autenticado no puede realizar compras.
     */
    public function test_unauthenticated_user_cannot_purchase(): void
    {
        $product = Product::factory()->create(['stock' => 10]);

        $this->postJson("/api/products/{$product->id}/purchase", ['quantity' => 1])
            ->assertStatus(401);
    }

    // -------------------------------------------------------
    // VALIDACIÓN
    // -------------------------------------------------------

    /**
     * La compra falla si la cantidad es inválida.
     */
    public function test_purchase_fails_with_invalid_quantity(): void
    {
        $user    = User::factory()->create();
        $product = Product::factory()->create(['stock' => 10]);

        $this->actingAs($user)
            ->postJson("/api/products/{$product->id}/purchase", ['quantity' => 0])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['quantity']);
    }
}
