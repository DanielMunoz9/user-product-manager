# API REST – User Product Manager

API REST desarrollada con **Laravel 11** y **PostgreSQL** para gestión de usuarios, productos y compras con autenticación basada en cookies HTTPOnly (Laravel Sanctum).

---

## Tecnologías

| Tecnología     | Versión  |
|----------------|----------|
| PHP            | >= 8.2   |
| Laravel        | 11.x     |
| PostgreSQL     | >= 15    |
| Laravel Sanctum| 4.x      |

---

## Requisitos previos

- PHP >= 8.2 con extensiones: `pgsql`, `pdo_pgsql`, `mbstring`, `openssl`, `tokenizer`
- Composer
- PostgreSQL (local o remoto, p.ej. Supabase)
- Git

---

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/<tu-usuario>/<tu-repo>.git
cd laravel-backend
```

### 2. Instalar dependencias

```bash
composer install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
php artisan key:generate
```

Edita el archivo `.env` con los datos de tu base de datos:

```env
APP_NAME="User Product Manager"
APP_ENV=local
APP_KEY=              # generado por el comando anterior
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=pgsql
DB_HOST=db.xxxxxxxxxxxx.supabase.co   # host de tu instancia PostgreSQL
DB_PORT=5432
DB_DATABASE=postgres
DB_USERNAME=postgres
DB_PASSWORD=tu_contraseña

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_ENCRYPT=true
SESSION_SECURE_COOKIE=false           # true en producción con HTTPS

SANCTUM_STATEFUL_DOMAINS=localhost:4200,127.0.0.1:4200
```

### 4. Ejecutar migraciones

```bash
php artisan migrate
```

### 5. Ejecutar seeders (datos de prueba)

```bash
php artisan db:seed
```

O en un solo comando:

```bash
php artisan migrate --seed
```

### 6. Levantar el servidor de desarrollo

```bash
php artisan serve
```

La API estará disponible en: `http://localhost:8000`

---

## Variables de entorno necesarias

| Variable                    | Descripción                                        |
|-----------------------------|----------------------------------------------------|
| `APP_KEY`                   | Clave de cifrado de la aplicación                  |
| `DB_CONNECTION`             | Driver de base de datos (`pgsql`)                  |
| `DB_HOST`                   | Host del servidor PostgreSQL                       |
| `DB_PORT`                   | Puerto PostgreSQL (`5432`)                         |
| `DB_DATABASE`               | Nombre de la base de datos                         |
| `DB_USERNAME`               | Usuario de la base de datos                        |
| `DB_PASSWORD`               | Contraseña de la base de datos                     |
| `SESSION_DRIVER`            | Driver de sesiones (`database` en producción)      |
| `SESSION_SECURE_COOKIE`     | `true` en producción con HTTPS                     |
| `SANCTUM_STATEFUL_DOMAINS`  | Dominios del frontend Angular permitidos           |

---

## Estructura del proyecto

```
laravel-backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/     # AuthController, UserController, ProductController, PurchaseController
│   │   ├── Middleware/      # CheckRole
│   │   └── Requests/        # Form Requests por módulo (Auth, User, Product, Purchase)
│   ├── Models/              # User, Product
│   ├── Repositories/        # Interfaces y implementaciones del patrón Repository
│   └── Services/            # AuthService, UserService, ProductService, PurchaseService
├── bootstrap/
│   └── app.php              # Registro de rutas, middlewares y manejo de excepciones (Laravel 11)
├── database/
│   ├── factories/           # UserFactory, ProductFactory
│   ├── migrations/          # Migraciones de users, products, purchases
│   └── seeders/             # UserSeeder, ProductSeeder, DatabaseSeeder
├── routes/
│   ├── auth.php             # /api/auth/*
│   ├── users.php            # /api/users/*
│   └── products.php         # /api/products/* + compras
├── tests/
│   └── Feature/             # AuthTest, ProductTest, PurchaseTest
├── phpunit.xml
└── .env.example
```

---

## Endpoints de la API

### Autenticación (`/api/auth`)

| Método | Ruta              | Autenticación | Descripción                    |
|--------|-------------------|---------------|--------------------------------|
| POST   | `/api/auth/register` | ❌ Pública     | Registrar nuevo usuario        |
| POST   | `/api/auth/login`    | ❌ Pública     | Iniciar sesión                 |
| POST   | `/api/auth/logout`   | ✅ Requerida   | Cerrar sesión                  |
| GET    | `/api/auth/me`       | ✅ Requerida   | Perfil del usuario autenticado |

### Usuarios (`/api/users`) — Solo Admin

| Método | Ruta              | Descripción              |
|--------|-------------------|--------------------------|
| GET    | `/api/users`       | Listar usuarios paginados |
| GET    | `/api/users/{id}`  | Ver usuario por ID        |
| POST   | `/api/users`       | Crear usuario             |
| PUT    | `/api/users/{id}`  | Actualizar usuario        |
| DELETE | `/api/users/{id}`  | Eliminar usuario          |

### Productos (`/api/products`)

| Método | Ruta                          | Rol       | Descripción              |
|--------|-------------------------------|-----------|--------------------------|
| GET    | `/api/products`               | Cualquiera | Listar productos          |
| GET    | `/api/products/{id}`          | Cualquiera | Ver producto por ID       |
| POST   | `/api/products`               | Admin     | Crear producto            |
| PUT    | `/api/products/{id}`          | Admin     | Actualizar producto       |
| DELETE | `/api/products/{id}`          | Admin     | Eliminar producto         |
| POST   | `/api/products/{id}/purchase` | Cualquiera | Comprar producto          |

---

## Reglas de contraseña

Las contraseñas deben cumplir:
- Mínimo 8 caracteres
- Al menos una letra mayúscula
- Al menos un número
- Al menos un carácter especial (`@$!%*#?&`)

---

## Seguridad implementada

- **Cookies HTTPOnly**: Sesiones manejadas por Laravel Sanctum con cookies cifradas.
- **CSRF Protection**: Activada para peticiones stateful.
- **Control de roles**: Middleware `CheckRole` que restringe rutas por rol (`admin`/`user`).
- **Validación estricta**: Todos los endpoints usan Form Requests con reglas tipadas.
- **Transacciones atómicas**: Las compras usan `DB::transaction` con `lockForUpdate` para evitar condiciones de carrera.
- **SQL Injection**: Prevenido mediante Eloquent ORM y query builder de Laravel.

---

## Ejecutar pruebas

```bash
php artisan test
```

O con phpunit directamente:

```bash
vendor/bin/phpunit
```

Ver resultados por suite:

```bash
php artisan test --testsuite=Feature
```

---

## Control de versiones – Gitflow

El proyecto sigue el flujo de trabajo Gitflow:

```
main         → Código en producción
develop      → Integración continua
feature/*    → Desarrollo de nuevas funcionalidades
```

Ejemplos de ramas:
- `feature/auth-module`
- `feature/product-crud`
- `feature/purchase-service`

---

## Probar la API

Se incluye una colección de Postman en:

```
postman/UserProductManager.postman_collection.json
```

Pasos para importarla:
1. Abrir Postman.
2. `File → Import`.
3. Seleccionar el archivo `UserProductManager.postman_collection.json`.
4. Crear una variable de entorno `base_url = http://localhost:8000`.

---

## Credenciales de prueba (después de ejecutar seeders)

| Rol   | Email                       | Contraseña     |
|-------|-----------------------------|----------------|
| Admin | `admin@userproduct.com`     | `Admin1234!`   |
| User  | `user@userproduct.com`      | `User1234!`    |
