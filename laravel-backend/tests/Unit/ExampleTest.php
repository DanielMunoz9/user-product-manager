<?php

declare(strict_types=1);

namespace Tests\Unit;

use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

/**
 * Ejemplo de unit test puro (sin base de datos).
 *
 * Verifica lógica de negocio aislada sin depender del framework.
 */
class ExampleTest extends TestCase
{
    #[Test]
    public function it_calculates_purchase_subtotal_correctly(): void
    {
        $price    = 29.99;
        $quantity = 3;
        $expected = 89.97;

        $result = round($price * $quantity, 2);

        $this->assertEquals($expected, $result);
    }

    #[Test]
    public function it_detects_strong_password(): void
    {
        $strongPassword = 'Admin1234!';

        $this->assertMatchesRegularExpression('/[A-Z]/', $strongPassword, 'Debe tener mayúscula');
        $this->assertMatchesRegularExpression('/[0-9]/', $strongPassword, 'Debe tener número');
        $this->assertMatchesRegularExpression('/[^A-Za-z0-9\s]/', $strongPassword, 'Debe tener especial');
        $this->assertGreaterThanOrEqual(8, strlen($strongPassword), 'Mínimo 8 caracteres');
    }
}
