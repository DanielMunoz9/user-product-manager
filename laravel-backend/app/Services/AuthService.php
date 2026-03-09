<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/**
 * Servicio de autenticación.
 *
 * Responsable de gestionar el registro, inicio y cierre de sesión,
 * incluyendo la asignación automática de roles.
 */
class AuthService
{
    public function __construct(
        private readonly UserRepositoryInterface $userRepository,
    ) {}

    /**
     * Registra un nuevo usuario en el sistema.
     *
     * El primer usuario registrado recibe automáticamente el rol de ADMIN.
     * Los usuarios posteriores reciben el rol USER.
     *
     * @param  array<string, string> $data Datos validados del formulario.
     * @return User
     */
    public function register(array $data): User
    {
        $role = $this->userRepository->count() === 0
            ? User::ROLE_ADMIN
            : User::ROLE_USER;

        return $this->userRepository->create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => $data['password'], // el cast 'hashed' lo encripta automáticamente
            'role'     => $role,
        ]);
    }

    /**
     * Autentica un usuario con email y contraseña.
     *
     * Utiliza la sesión de Laravel para mantener la autenticación
     * mediante cookies HTTPOnly.
     *
     * @param  array<string, string> $credentials Credenciales del usuario.
     * @param  bool                  $remember    Mantener sesión activa.
     * @return User
     * @throws ValidationException Si las credenciales son incorrectas.
     */
    public function login(array $credentials, bool $remember = false): User
    {
        if (! Auth::attempt($credentials, $remember)) {
            throw ValidationException::withMessages([
                'email' => ['Las credenciales proporcionadas son incorrectas.'],
            ]);
        }

        if (request()->hasSession()) {
            request()->session()->regenerate();
        }

        return Auth::user() ?? throw new \Illuminate\Auth\AuthenticationException('Authentication failed.');
    }

    /**
     * Cierra la sesión del usuario autenticado.
     *
     * Invalida la sesión y regenera el token CSRF.
     *
     * @return void
     */
    public function logout(): void
    {
        Auth::guard('web')->logout();

        if (request()->hasSession()) {
            request()->session()->invalidate();
            request()->session()->regenerateToken();
        }
    }

    /**
     * Retorna el usuario actualmente autenticado.
     *
     * @return User
     * @throws AuthenticationException Si no hay sesión activa.
     */
    public function currentUser(): User
    {
        $user = Auth::user();

        if (! $user) {
            throw new AuthenticationException('No hay sesión activa.');
        }

        return $user;
    }
}
