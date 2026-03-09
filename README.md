# User Product Manager

Sistema de gestión de usuarios y productos construido con **Laravel 12** (API REST) y **Angular 18** (SPA), siguiendo principios de arquitectura limpia, SOLID y buenas prácticas de seguridad para entornos de producción.

---

## Arquitectura del proyecto

```
Proyecto_Laravel_Angular/
├── laravel-backend/               # API REST Laravel 12
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/       # AuthController, UserController, ProductController, PurchaseController
│   │   │   ├── Middleware/        # CheckRole
│   │   │   └── Requests/
│   │   │       ├── Auth/          # LoginRequest, RegisterRequest
│   │   │       ├── Product/       # StoreProductRequest, UpdateProductRequest
│   │   │       ├── Purchase/      # StorePurchaseRequest
│   │   │       └── User/          # StoreUserRequest, UpdateUserRequest
│   │   ├── Models/                # User, Product
│   │   ├── Providers/             # AppServiceProvider (IoC bindings)
│   │   ├── Repositories/
│   │   │   ├── Contracts/         # UserRepositoryInterface, ProductRepositoryInterface
│   │   │   ├── UserRepository.php
│   │   │   └── ProductRepository.php
│   │   └── Services/              # AuthService, UserService, ProductService, PurchaseService
│   ├── bootstrap/
│   │   └── app.php                # Configuración L12: rutas, middleware, excepciones
│   ├── config/
│   │   └── cors.php               # CORS para Angular frontend
│   ├── database/
│   │   ├── migrations/            # users, products
│   │   └── seeders/               # UserSeeder, ProductSeeder, DatabaseSeeder
│   └── routes/
│       ├── auth.php               # /api/auth/*
│       ├── users.php              # /api/users/* (solo admin)
│       └── products.php           # /api/products/*
│
├── angular-frontend/              # SPA Angular 18
│   └── src/app/
│       ├── app.config.ts          # Configuración standalone
│       ├── app.routes.ts          # Rutas raíz con lazy loading
│       ├── core/
│       │   ├── guards/            # authGuard, roleGuard (+ guards.spec.ts)
│       │   ├── interceptors/      # authInterceptor (cookies), errorInterceptor (logs globales)
│       │   └── services/          # AuthService, UserService, ProductService, CartService, NotificationService
│       ├── modules/
│       │   ├── auth/              # Login, Register (+ login.component.spec.ts)
│       │   ├── admin/             # Dashboard, UserList, ProductList
│       │   └── user/              # Catalog, Cart
│       └── shared/
│           ├── components/
│           │   └── toast/         # ToastComponent (notificaciones globales)
│           └── interfaces/        # models.interface.ts (User, Product, CartItem, etc.)
│
└── postman/
    └── User_Product_Manager.postman_collection.json
```

---

## Requisitos previos

| Herramienta   | Versión mínima |
|---------------|----------------|
| PHP           | 8.2            |
| Composer      | 2.x            |
| Node.js       | 20.x           |
| npm           | 10.x           |
| PostgreSQL    | 15.x           |
| Angular CLI   | 18.x           |

---

## Instalación del backend (Laravel 12)

### 1. Clonar e instalar dependencias

```bash
cd laravel-backend
composer install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
php artisan key:generate
```

Editar `.env` con los datos de la base de datos PostgreSQL:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=user_product_manager
DB_USERNAME=postgres
DB_PASSWORD=tu_password
```

### 3. Crear base de datos

```sql
CREATE DATABASE user_product_manager;
```

### 4. Ejecutar migraciones y seeders

```bash
php artisan migrate
php artisan db:seed
```

### 5. Instalar Laravel Sanctum y configurar sesiones

```bash
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate
```

### 6. Iniciar el servidor de desarrollo

```bash
php artisan serve
```

La API estará disponible en `http://localhost:8000/api`

---

## Instalación del frontend (Angular 18)

### 1. Instalar dependencias

```bash
cd angular-frontend
npm install
```

### 2. Configurar entorno

Editar `src/environments/environment.ts` si el backend no está en `localhost:8000`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api',
};
```

### 3. Iniciar el servidor de desarrollo

```bash
ng serve
```

La aplicación estará disponible en `http://localhost:4200`

### 4. Ejecutar pruebas unitarias

```bash
# Ejecutar todos los tests (modo watch)
ng test

# Ejecutar tests una sola vez con reporte de cobertura
ng test --watch=false --code-coverage
```

Los archivos de tests están ubicados junto a cada archivo fuente (`.spec.ts`):

| Archivo                              | Qué prueba                                    |
|--------------------------------------|-----------------------------------------------|
| `auth.service.spec.ts`               | Login, logout, register, estado reactivo      |
| `cart.service.spec.ts`               | Agregar, actualizar, eliminar, vaciar carrito |
| `guards.spec.ts`                     | AuthGuard y RoleGuard con distintos roles      |
| `login.component.spec.ts`            | Renderizado, validaciones, flujos auth        |

### 5. Linting y formateo de código

```bash
# Verificar errores de estilo y buenas prácticas
ng lint

# Formatear el código con Prettier
npx prettier --write "src/**/*.{ts,html,scss}"

# Verificar formato sin modificar archivos
npx prettier --check "src/**/*.{ts,html,scss}"
```

La configuración de reglas se encuentra en:
- `.eslintrc.json` — reglas TypeScript/Angular (incluye a11y)
- `.prettierrc` — reglas de formato

### 6. Build de producción

```bash
ng build --configuration=production
```

Los artefactos de build se generan en `dist/angular-frontend/browser/`.

---

## Credenciales de prueba (seeders)

| Rol   | Email                | Contraseña   |
|-------|----------------------|--------------|
| Admin | admin@userproduct.com | Admin1234!   |
| User  | user@userproduct.com  | User1234!    |

---

## Endpoints de la API

### Autenticación

| Método | Endpoint            | Descripción                         | Auth requerida |
|--------|---------------------|-------------------------------------|----------------|
| POST   | /api/auth/register  | Registro de nuevo usuario           | No             |
| POST   | /api/auth/login     | Inicio de sesión                    | No             |
| POST   | /api/auth/logout    | Cierre de sesión                    | Si             |
| GET    | /api/auth/me        | Perfil del usuario autenticado      | Si             |

### Usuarios

| Método | Endpoint         | Descripción                  | Rol requerido |
|--------|------------------|------------------------------|---------------|
| GET    | /api/users       | Listar usuarios (paginado)   | admin         |
| GET    | /api/users/{id}  | Detalle de un usuario        | admin         |
| POST   | /api/users       | Crear usuario                | admin         |
| PUT    | /api/users/{id}  | Actualizar usuario           | admin         |
| DELETE | /api/users/{id}  | Eliminar usuario             | admin         |

### Productos

| Método | Endpoint                    | Descripción                     | Rol requerido |
|--------|-----------------------------|---------------------------------|---------------|
| GET    | /api/products               | Listar productos (paginado)     | autenticado   |
| GET    | /api/products/{id}          | Detalle de un producto          | autenticado   |
| POST   | /api/products               | Crear producto                  | admin         |
| PUT    | /api/products/{id}          | Actualizar producto             | admin         |
| DELETE | /api/products/{id}          | Eliminar producto               | admin         |
| POST   | /api/products/{id}/purchase | Comprar producto                | autenticado   |

---

## Formato de respuesta estándar

Todas las respuestas siguen el siguiente esquema:

```json
{
  "message": "Descripción de la operación",
  "data": {}
}
```

### Ejemplo de login exitoso

```json
{
  "message": "Sesión iniciada correctamente.",
  "data": {
    "id": 1,
    "name": "Administrador",
    "email": "admin@userproduct.com",
    "role": "admin"
  }
}
```

### Ejemplo de listado paginado de productos

```json
{
  "message": "Productos obtenidos correctamente.",
  "data": {
    "current_page": 1,
    "data": [
      {
        "id": 1,
        "name": "Laptop Pro 15\"",
        "description": "Laptop de alto rendimiento...",
        "price": "1299.99",
        "stock": 50,
        "created_at": "2025-01-01T00:00:00.000000Z",
        "updated_at": "2025-01-01T00:00:00.000000Z"
      }
    ],
    "total": 5,
    "per_page": 15,
    "last_page": 1,
    "from": 1,
    "to": 5
  }
}
```

### Ejemplo de compra exitosa

```json
{
  "message": "Compra realizada exitosamente.",
  "data": {
    "product": {
      "id": 1,
      "name": "Laptop Pro 15\"",
      "price": "1299.99"
    },
    "quantity": 2,
    "unit_price": 1299.99,
    "total_price": 2599.98,
    "remaining_stock": 48
  }
}
```

### Ejemplo de error de validación (422)

```json
{
  "message": "El campo email ya ha sido registrado.",
  "errors": {
    "email": ["Este email ya está registrado."]
  }
}
```

### Ejemplo de error de autorización (403)

```json
{
  "message": "No tienes permisos para realizar esta acción.",
  "data": null
}
```

---

## Seguridad implementada

- **Autenticación**: Laravel Sanctum con cookies HTTPOnly (stateful API)
- **Autorización**: Middleware `CheckRole` con verificación a nivel de ruta
- **Contraseñas**: Hashing automático mediante el cast `hashed` de Eloquent
- **SQL Injection**: Prevenido mediante Eloquent ORM (prepared statements)
- **CORS**: Configurado para permitir solo el origen del frontend Angular
- **Validación**: FormRequest classes con reglas estrictas para cada endpoint
- **Concurrencia**: `lockForUpdate()` y `decrement()` atómico en el servicio de compras
- **Sanitización**: Laravel valida y sanitiza inputs automáticamente

---

## Testing con Postman

1. Importar el archivo `postman/User_Product_Manager.postman_collection.json` en Postman
2. Crear un Environment en Postman con la variable:
   - `baseUrl` = `http://localhost:8000/api`
3. Activar la opción **"Automatically follow redirects"** y **"Send cookies"** en Postman
4. Ejecutar primero el endpoint **Register** o **Login** para iniciar sesión
5. Probar el resto de endpoints (la cookie de sesión se incluirá automáticamente)

---

## Plan de commits con Gitflow

### Ramas principales

- `main`: código listo para producción
- `develop`: rama de integración continua

### Historial de commits sugerido

```
feat(backend): initial project setup - Laravel 12 + PostgreSQL config

feat(backend): add User and Product models with migrations and seeders

feat(backend): implement Repository pattern with interfaces and Eloquent implementations

feat(backend): add AuthService, UserService, ProductService and PurchaseService

feat(backend): add controllers, FormRequest classes, CheckRole middleware and route files

feat(frontend): initial Angular 18 SPA setup with TailwindCSS and standalone configuration

feat(frontend): implement core layer - AuthService, CartService (Signals), guards and interceptor

feat(frontend): add Auth module with Login and Register reactive forms with password validation

feat(frontend): add Admin module with Dashboard, UserList and ProductList components (OnPush)

feat(frontend): add User module with product catalog and shopping cart with real-time totals

docs: add README, Postman collection and project architecture documentation
```

---

## Arquitectura de capas (backend)

```
Request -> Controller -> Service -> Repository -> Model -> Database
               |               |
           Validates       Applies
           Input            Business
           (FormRequest)    Logic
```

**Principios SOLID aplicados:**

- **S**: Cada clase tiene una única responsabilidad (Repository solo persiste, Service solo aplica lógica de negocio)
- **O**: Las interfaces permiten extender sin modificar (nuevo repositorio = nueva clase, no modificacion)
- **L**: Las implementaciones sustituyen las interfaces sin alterar el comportamiento esperado
- **I**: Interfaces granulares separadas por dominio (UserRepositoryInterface, ProductRepositoryInterface)
- **D**: Los servicios dependen de abstracciones (interfaces), no de implementaciones concretas

---

## Licencia

MIT License. Ver `LICENSE` para más detalles.
