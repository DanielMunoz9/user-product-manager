# Guía de Tests — User Product Manager

## Backend (PHP / Laravel)

Los tests de integración usan **SQLite en memoria** para garantizar aislamiento completo (no tocan PostgreSQL).

### Configuración

El archivo `phpunit.xml` en la raíz del backend configura el entorno de pruebas:

```xml
<env name="DB_CONNECTION" value="sqlite"/>
<env name="DB_DATABASE" value=":memory:"/>
```

### Ejecutar tests

```bash
cd laravel-backend

# Todos los tests
php artisan test

# Tests en paralelo (más rápido)
php artisan test --parallel

# Filtrar por clase
php artisan test --filter AuthTest
php artisan test --filter ProductTest
php artisan test --filter PurchaseTest

# Con detalle (verbose)
php artisan test --verbose

# Con cobertura de código
php artisan test --coverage
```

### Estructura de tests

```
tests/
├── Feature/
│   ├── AuthTest.php         # 8 tests — Autenticación completa
│   ├── ProductTest.php      # 8 tests — CRUD y permisos
│   └── PurchaseTest.php     # 4 tests — Flujo de compras
└── Unit/
    └── (disponible para tests unitarios futuros)
```

### Tests disponibles

#### AuthTest (8 tests)

| Test | Descripción |
|------|-------------|
| `test_first_user_is_admin` | El primer registro recibe rol admin |
| `test_subsequent_user_is_regular` | Registros posteriores reciben rol user |
| `test_duplicate_email_rejected` | No permite emails duplicados |
| `test_login_with_valid_credentials` | Login exitoso devuelve datos del usuario |
| `test_login_with_invalid_credentials` | Login fallido devuelve 422 |
| `test_authenticated_user_can_get_profile` | GET /auth/me devuelve perfil |
| `test_guest_cannot_access_profile` | Sin autenticar devuelve 401 |
| `test_logout_invalidates_session` | Logout invalida la sesión |

#### ProductTest (8 tests)

| Test | Descripción |
|------|-------------|
| `test_admin_can_create_product` | Admin crea producto correctamente |
| `test_user_cannot_create_product` | Usuario sin admin recibe 403 |
| `test_authenticated_can_list_products` | Listado disponible para todos |
| `test_admin_can_update_product` | Admin actualiza producto |
| `test_admin_can_delete_product` | Admin elimina producto |
| `test_product_requires_valid_data` | Validación de campos requeridos |
| `test_product_stock_validation` | Stock no puede ser negativo |
| `test_guest_cannot_access_products` | Sin auth devuelve 401 |

#### PurchaseTest (4 tests)

| Test | Descripción |
|------|-------------|
| `test_user_can_purchase_product` | Compra reduce el stock correctamente |
| `test_purchase_fails_insufficient_stock` | No permite comprar más del stock |
| `test_purchase_requires_positive_quantity` | Cantidad debe ser >= 1 |
| `test_guest_cannot_purchase` | Sin auth devuelve 401 |

---

## Frontend (Angular / Karma + Jasmine)

```bash
cd angular-frontend

# Tests con watch (modo desarrollo)
npm test

# Tests sin watch (CI)
npm test -- --watch=false --browsers=ChromeHeadless

# Con cobertura
npm run test:coverage
```

### Tests disponibles

| Servicio/Guardia | Aspectos cubiertos |
|------------------|--------------------|
| `AuthService` | Login, logout, estado de sesión, perfil |
| `CartService` | Agregar, eliminar, calcular total |
| `AuthGuard` | Redirige a login si no autenticado |
| `RoleGuard` | Redirige si rol insuficiente |
| `ErrorInterceptor` | Manejo de 401, 403, 500 |
