<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Seeder de usuarios.
 *
 * Crea un usuario administrador y un usuario estándar para
 * facilitar las pruebas iniciales del sistema.
 *
 * ADVERTENCIA: No ejecutar en producción sin cambiar las credenciales.
 */
class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Administrador del sistema
        User::firstOrCreate(
            ['email' => 'admin@userproduct.com'],
            [
                'name'     => 'Administrador',
                'password' => 'Admin1234!',  // el cast 'hashed' lo cifra automáticamente
                'role'     => User::ROLE_ADMIN,
            ]
        );

        // Usuario estándar de prueba
        User::firstOrCreate(
            ['email' => 'user@userproduct.com'],
            [
                'name'     => 'Usuario Prueba',
                'password' => 'User1234!',
                'role'     => User::ROLE_USER,
            ]
        );
    }
}
