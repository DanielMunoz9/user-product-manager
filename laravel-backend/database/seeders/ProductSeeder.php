<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

/**
 * Seeder de productos.
 *
 * Genera un conjunto de productos de demostración para
 * facilitar las pruebas del catálogo y las compras.
 */
class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name'        => 'Laptop Pro 15"',
                'category'    => 'Computadoras',
                'description' => 'Laptop de alto rendimiento con procesador Intel Core i7, 16GB RAM y 512GB SSD NVMe.',
                'price'       => 1299.99,
                'stock'       => 50,
            ],
            [
                'name'        => 'Monitor UHD 27"',
                'category'    => 'Monitores',
                'description' => 'Monitor 4K UHD con panel IPS, 144Hz de frecuencia de actualización y soporte HDR10.',
                'price'       => 499.99,
                'stock'       => 30,
            ],
            [
                'name'        => 'Teclado Mecánico RGB',
                'category'    => 'Periféricos',
                'description' => 'Teclado mecánico con switches Cherry MX Red, retroiluminación RGB por tecla y marco de aluminio.',
                'price'       => 149.99,
                'stock'       => 100,
            ],
            [
                'name'        => 'Mouse Inalámbrico',
                'category'    => 'Periféricos',
                'description' => 'Mouse ergonómico inalámbrico con sensor óptico de 12000 DPI y batería recargable de larga duración.',
                'price'       => 79.99,
                'stock'       => 75,
            ],
            [
                'name'        => 'Auriculares Gaming 7.1',
                'category'    => 'Audio',
                'description' => 'Auriculares con sonido envolvente 7.1 virtual, micrófono con cancelación de ruido y almohadillas de memory foam.',
                'price'       => 119.99,
                'stock'       => 60,
            ],
        ];

        foreach ($products as $product) {
            Product::firstOrCreate(['name' => $product['name']], $product);
        }
    }
}
