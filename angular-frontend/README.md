# User Product Manager — Frontend Angular

Aplicación SPA construida con **Angular 18** con arquitectura de componentes standalone, gestión de estado reactivo con *signals* y diseño con **Tailwind CSS**.

---

## Tecnologías

| Tecnología      | Versión  |
|-----------------|----------|
| Angular         | 18.x     |
| TypeScript      | 5.x      |
| Tailwind CSS    | 3.x      |
| RxJS            | 7.x      |

---

## Requisitos

- Node.js >= 18
- npm >= 9

---

## Instalación

```bash
cd angular-frontend
npm install
```

---

## Servidor de Desarrollo

```bash
npm start
```

La aplicación queda disponible en `http://localhost:4200`.

> El backend debe estar corriendo en `http://localhost:8000` para que el frontend funcione.

---

## Builds

```bash
# Build de producción
npm run build

# Build con watch (desarrollo)
npm run watch
```

---

## Tests

```bash
# Tests unitarios
npm test

# Tests con cobertura
npm run test:coverage
```

---

## Estructura

```
src/
├── app/
│   ├── core/
│   │   ├── guards/          # AuthGuard, RoleGuard
│   │   ├── interceptors/    # AuthInterceptor, ErrorInterceptor
│   │   └── services/        # AuthService, ProductService, CartService
│   ├── features/
│   │   ├── auth/            # Login, Register
│   │   ├── products/        # Lista, Detalle, Formulario
│   │   └── users/           # Gestión de usuarios (admin)
│   └── shared/
│       ├── components/      # Toast, Loading, Confirmation
│       └── directives/      # RoleDirective
├── environments/
│   ├── environment.ts       # Desarrollo
│   └── environment.prod.ts  # Producción
└── styles/
    └── tailwind.css
```

---

## Variables de Entorno

Editar `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api'
};
```

---

## Autenticación

La autenticación usa cookies HTTPOnly (Sanctum SPA). El interceptor `AuthInterceptor` añade automáticamente:
- `withCredentials: true` — necesario para enviar cookies
- Header `Accept: application/json`

No se almacenan tokens en `localStorage` ni `sessionStorage`.

---

## Control de Acceso por Roles

| Ruta                | Rol requerido |
|---------------------|---------------|
| `/login`            | Público       |
| `/register`         | Público       |
| `/products`         | Autenticado   |
| `/products/new`     | admin         |
| `/products/:id/edit`| admin         |
| `/users`            | admin         |
| `/cart`             | Autenticado   |
