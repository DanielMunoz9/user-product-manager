<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Pruebas del módulo de productos.
 *
 * Cubre CRUD de productos y control de acceso por rol.
 */
class ProductTest extends TestCase
{
    use RefreshDatabase;

    private function adminUser(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    private function regularUser(): User
    {
        return User::factory()->create(['role' => 'user']);
    }

    private function makeProduct(array $overrides = []): array
    {
        return array_merge([
            'name'        => 'Producto Test',
            'category'    => 'Electrónica',
            'description' => 'Descripción larga del producto de prueba para el catálogo.',
            'price'       => 99.99,
            'stock'       => 10,
        ], $overrides);
    }

    // -------------------------------------------------------
    // LISTADO
    // -------------------------------------------------------

    /**
     * Un usuario autenticado puede listar productos.
     */
    public function test_authenticated_user_can_list_products(): void
    {
        Product::factory()->count(3)->create();
        $user = $this->regularUser();

        $this->actingAs($user)
            ->getJson('/api/products')
            ->assertStatus(200)
            ->assertJsonStructure(['message', 'data']);
    }

    /**
     * Un usuario no autenticado no puede listar productos.
     */
    public function test_unauthenticated_user_cannot_list_products(): void
    {
        $this->getJson('/api/products')
            ->assertStatus(401);
    }

    // -------------------------------------------------------
    // CREACIÓN (solo admin)
    // -------------------------------------------------------

    /**
     * Un administrador puede crear un producto.
     */
    public function test_admin_can_create_product(): void
    {
        $admin = $this->adminUser();

        $this->actingAs($admin)
            ->postJson('/api/products', $this->makeProduct())
            ->assertStatus(201)
            ->assertJsonPath('data.name', 'Producto Test')
            ->assertJsonPath('data.category', 'Electrónica');

        $this->assertDatabaseHas('products', ['name' => 'Producto Test']);
    }

    /**
     * Un usuario sin rol admin no puede crear productos.
     */
    public function test_regular_user_cannot_create_product(): void
    {
        $user = $this->regularUser();

        $this->actingAs($user)
            ->postJson('/api/products', $this->makeProduct())
            ->assertStatus(403);
    }

    /**
     * La creación falla si faltan campos requeridos.
     */
    public function test_create_product_fails_without_required_fields(): void
    {
        $admin = $this->adminUser();

        $this->actingAs($admin)
            ->postJson('/api/products', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'category', 'description', 'price', 'stock']);
    }

    // -------------------------------------------------------
    // ACTUALIZACIÓN (solo admin)
    // -------------------------------------------------------

    /**
     * Un administrador puede actualizar un producto.
     */
    public function test_admin_can_update_product(): void
    {
        $admin   = $this->adminUser();
        $product = Product::factory()->create();

        $this->actingAs($admin)
            ->putJson("/api/products/{$product->id}", ['name' => 'Nombre Actualizado'])
            ->assertStatus(200)
            ->assertJsonPath('data.name', 'Nombre Actualizado');
    }

    /**
     * Un usuario sin rol admin no puede actualizar productos.
     */
    public function test_regular_user_cannot_update_product(): void
    {
        $user    = $this->regularUser();
        $product = Product::factory()->create();

        $this->actingAs($user)
            ->putJson("/api/products/{$product->id}", ['name' => 'Nombre Nuevo'])
            ->assertStatus(403);
    }

    // -------------------------------------------------------
    // ELIMINACIÓN (solo admin)
    // -------------------------------------------------------

    /**
     * Un administrador puede eliminar un producto.
     */
    public function test_admin_can_delete_product(): void
    {
        $admin   = $this->adminUser();
        $product = Product::factory()->create();

        $this->actingAs($admin)
            ->deleteJson("/api/products/{$product->id}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    /**
     * Un usuario sin rol admin no puede eliminar productos.
     */
    public function test_regular_user_cannot_delete_product(): void
    {
        $user    = $this->regularUser();
        $product = Product::factory()->create();

        $this->actingAs($user)
            ->deleteJson("/api/products/{$product->id}")
            ->assertStatus(403);
    }
}
