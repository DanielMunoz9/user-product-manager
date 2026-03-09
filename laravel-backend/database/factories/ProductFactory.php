<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory de productos para pruebas.
 *
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    /**
     * Define el estado por defecto del modelo.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $categories = ['Electrónica', 'Computadoras', 'Periféricos', 'Audio', 'Accesorios'];

        return [
            'name'        => fake()->words(3, true),
            'category'    => fake()->randomElement($categories),
            'description' => fake()->paragraph(2),
            'price'       => fake()->randomFloat(2, 1, 999),
            'stock'       => fake()->numberBetween(0, 100),
        ];
    }

    /**
     * Estado para productos sin stock.
     */
    public function outOfStock(): static
    {
        return $this->state(['stock' => 0]);
    }
}
