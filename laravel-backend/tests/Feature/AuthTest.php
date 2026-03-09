<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Pruebas del módulo de autenticación.
 *
 * Cubre registro, login, logout y obtención del perfil.
 */
class AuthTest extends TestCase
{
    use RefreshDatabase;

    // -------------------------------------------------------
    // REGISTRO
    // -------------------------------------------------------

    /**
     * El primer usuario en registrarse recibe rol admin.
     */
    public function test_first_user_registered_gets_admin_role(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name'                  => 'Admin User',
            'email'                 => 'admin@example.com',
            'password'              => 'Password1!',
            'password_confirmation' => 'Password1!',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.role', 'admin');
    }

    /**
     * Los usuarios posteriores al primero reciben rol user.
     */
    public function test_subsequent_users_get_user_role(): void
    {
        User::factory()->create(['role' => 'admin']);

        $response = $this->postJson('/api/auth/register', [
            'name'                  => 'Regular User',
            'email'                 => 'user@example.com',
            'password'              => 'Password1!',
            'password_confirmation' => 'Password1!',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.role', 'user');
    }

    /**
     * El registro falla si la contraseña no cumple los requisitos de seguridad.
     */
    public function test_register_fails_with_weak_password(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name'                  => 'Test User',
            'email'                 => 'test@example.com',
            'password'              => '12345678',
            'password_confirmation' => '12345678',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['password']);
    }

    /**
     * El registro falla con un email duplicado.
     */
    public function test_register_fails_with_duplicate_email(): void
    {
        User::factory()->create(['email' => 'existing@example.com']);

        $response = $this->postJson('/api/auth/register', [
            'name'                  => 'Another User',
            'email'                 => 'existing@example.com',
            'password'              => 'Password1!',
            'password_confirmation' => 'Password1!',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    // -------------------------------------------------------
    // LOGIN
    // -------------------------------------------------------

    /**
     * Un usuario con credenciales correctas puede iniciar sesión.
     */
    public function test_user_can_login_with_correct_credentials(): void
    {
        $user = User::factory()->create([
            'password' => bcrypt('Password1!'),
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email'    => $user->email,
            'password' => 'Password1!',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.email', $user->email);
    }

    /**
     * El login falla con credenciales incorrectas.
     */
    public function test_login_fails_with_wrong_credentials(): void
    {
        User::factory()->create(['email' => 'user@example.com']);

        $response = $this->postJson('/api/auth/login', [
            'email'    => 'user@example.com',
            'password' => 'WrongPassword1!',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    // -------------------------------------------------------
    // PERFIL Y LOGOUT
    // -------------------------------------------------------

    /**
     * El usuario autenticado puede ver su perfil.
     */
    public function test_authenticated_user_can_see_profile(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->getJson('/api/auth/me');

        $response->assertStatus(200)
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.email', $user->email);
    }

    /**
     * Un usuario no autenticado no puede ver el perfil.
     */
    public function test_unauthenticated_user_cannot_see_profile(): void
    {
        $this->getJson('/api/auth/me')
            ->assertStatus(401);
    }

    /**
     * El usuario autenticado puede cerrar sesión.
     */
    public function test_authenticated_user_can_logout(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/auth/logout')
            ->assertStatus(200)
            ->assertJsonPath('message', 'Sesión cerrada correctamente.');
    }
}
