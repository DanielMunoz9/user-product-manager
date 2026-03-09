<?php

declare(strict_types=1);

namespace App\Http\Requests\User;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Request para la creación de usuarios por parte del administrador.
 *
 * Permite asignar rol explícito durante la creación.
 */
class StoreUserRequest extends FormRequest
{
    /**
     * Solo los administradores pueden acceder a este endpoint.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Reglas de validación para la creación de usuarios.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name'     => ['required', 'string', 'min:2', 'max:100'],
            'email'    => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => [
                'required',
                'string',
                'min:8',
                'regex:/[A-Z]/',
                'regex:/[0-9]/',
                'regex:/[^A-Za-z0-9\s]/',
            ],
            'role'     => ['sometimes', Rule::in([User::ROLE_ADMIN, User::ROLE_USER])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.unique'   => 'Este email ya está registrado.',
            'role.in'        => 'El rol debe ser admin o user.',
            'password.regex' => 'La contraseña debe contener al menos una mayúscula, un número y un carácter especial.',
        ];
    }
}
