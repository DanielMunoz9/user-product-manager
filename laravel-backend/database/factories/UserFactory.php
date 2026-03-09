<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * Factory de usuarios para pruebas.
 *
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected $model = User::class;

    /**
     * Define el estado por defecto del modelo.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name'              => fake()->name(),
            'email'             => fake()->unique()->safeEmail(),
            'password'          => bcrypt('Password1!'),
            'role'              => User::ROLE_USER,
            'remember_token'    => Str::random(10),
        ];
    }

    /**
     * Estado para usuarios administradores.
     */
    public function admin(): static
    {
        return $this->state(['role' => User::ROLE_ADMIN]);
    }
}
