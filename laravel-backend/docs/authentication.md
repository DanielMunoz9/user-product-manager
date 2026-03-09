# Flujo de Autenticación — User Product Manager

## Resumen

La autenticación utiliza **Laravel Sanctum** con sesiones basadas en cookies HTTPOnly. No se usan tokens Bearer en los headers — la autenticación es stateful mediante SPA (Single Page Application) session.

## Flujo completo

```
Cliente (Angular)                          Servidor (Laravel)
      │                                           │
      │  POST /api/auth/login                     │
      │  { email, password }           ─────────► │
      │                                           │  Valida credenciales
      │                                           │  Crea sesión en DB
      │  ◄─────────────────────────────           │
      │  Set-Cookie: laravel_session               │
      │  { user, role }                           │
      │                                           │
      │  GET /api/auth/me                         │
      │  Cookie: laravel_session       ─────────► │
      │                                           │  Verifica sesión
      │  ◄─────────────────────────────           │
      │  { id, name, email, role }                │
      │                                           │
      │  POST /api/auth/logout                    │
      │  Cookie: laravel_session       ─────────► │
      │                                           │  Invalida sesión
      │  ◄─────────────────────────────           │
      │  { message: "Sesión cerrada" }            │
```

## Configuración CORS / Sanctum

El middleware `EnsureFrontendRequestsAreStateful` de Sanctum procesa las peticiones del dominio configurado en `SANCTUM_STATEFUL_DOMAINS`.

```dotenv
SANCTUM_STATEFUL_DOMAINS=localhost:4200,127.0.0.1:4200
```

El frontend Angular debe enviar las peticiones con `withCredentials: true`:

```typescript
// Angular HttpClient — interceptor
request = request.clone({
  withCredentials: true
});
```

## Registro automático de rol Admin

El primer usuario registrado en el sistema recibe automáticamente el rol `admin`. Los registros posteriores reciben el rol `user`.

```php
// AuthService.php
$role = User::count() === 0 ? 'admin' : 'user';
```

## Validaciones de contraseña

Las contraseñas deben cumplir:
- Mínimo 8 caracteres
- Al menos 1 mayúscula
- Al menos 1 número
- Al menos 1 carácter especial

```php
Password::min(8)->mixedCase()->numbers()->symbols()
```

## Seguridad

| Medida                    | Configuración                        |
|---------------------------|--------------------------------------|
| Cookie HTTPOnly           | `SESSION_ENCRYPT=true`               |
| SameSite                  | `Lax` (configurable en `session.php`)|
| HTTPS en producción       | `SESSION_SECURE_COOKIE=true`         |
| Tiempo de sesión          | 120 minutos por defecto              |
| Almacenamiento de sesión  | Base de datos (`SESSION_DRIVER=database`) |
