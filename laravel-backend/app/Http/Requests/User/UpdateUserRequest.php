<?php

declare(strict_types=1);

namespace App\Http\Requests\User;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Request para la actualización de usuarios por parte del administrador.
 *
 * Todos los campos son opcionales para soportar actualizaciones parciales (PATCH).
 */
class UpdateUserRequest extends FormRequest
{
    /**
     * Solo los administradores pueden acceder a este endpoint.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Reglas de validación para la actualización de usuarios.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $userId = (int) $this->route('user');

        return [
            'name'     => ['sometimes', 'string', 'min:2', 'max:100'],
            'email'    => [
                'sometimes',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($userId),
            ],
            'password' => [
                'sometimes',
                'nullable',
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
            'email.unique'   => 'Este email ya está en uso por otro usuario.',
            'role.in'        => 'El rol debe ser admin o user.',
            'password.regex' => 'La contraseña debe contener al menos una mayúscula, un número y un carácter especial.',
        ];
    }
}
