<?php

declare(strict_types=1);

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Request de registro de usuario.
 *
 * Valida los datos de entrada para el proceso de registro.
 * Las reglas de contraseña siguen estándares de seguridad de producción.
 */
class RegisterRequest extends FormRequest
{
    /**
     * Determina si el usuario está autorizado para realizar esta request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Reglas de validación para el registro.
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
                'confirmed',
                'regex:/[A-Z]/',        // al menos una letra mayúscula
                'regex:/[0-9]/',        // al menos un número
                'regex:/[@$!%*#?&]/',   // al menos un carácter especial
            ],
        ];
    }

    /**
     * Mensajes personalizados de validación.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required'         => 'El nombre es obligatorio.',
            'name.min'              => 'El nombre debe tener al menos 2 caracteres.',
            'email.required'        => 'El email es obligatorio.',
            'email.email'           => 'El email no tiene un formato válido.',
            'email.unique'          => 'Este email ya está registrado.',
            'password.required'     => 'La contraseña es obligatoria.',
            'password.min'          => 'La contraseña debe tener al menos 8 caracteres.',
            'password.confirmed'    => 'Las contraseñas no coinciden.',
            'password.regex'        => 'La contraseña debe contener al menos una mayúscula, un número y un carácter especial (@$!%*#?&).',
        ];
    }
}
