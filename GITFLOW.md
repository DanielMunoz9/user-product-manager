# Reglas de contribucion y plan Gitflow

## Modelo de ramas

```
main          <- produccion estable
  |
develop       <- integracion continua
  |
feature/*     <- nuevas funcionalidades
fix/*         <- correcciones de bugs
release/*     <- preparacion de version
hotfix/*      <- correcciones urgentes en produccion
```

## Plan de commits minimos (11 commits)

### 1. Setup inicial del repositorio

```
git checkout -b develop
git commit -m "chore: initial monorepo setup - Laravel 11 + Angular 18"
```

### 2. Backend: modelos y migraciones

```
git checkout -b feature/backend-models develop
git commit -m "feat(backend): add User and Product models with migrations and seeders"
git checkout develop && git merge --no-ff feature/backend-models
```

### 3. Backend: capa de repositorios

```
git checkout -b feature/backend-repositories develop
git commit -m "feat(backend): implement UserRepository and ProductRepository with interfaces"
git checkout develop && git merge --no-ff feature/backend-repositories
```

### 4. Backend: capa de servicios

```
git checkout -b feature/backend-services develop
git commit -m "feat(backend): add AuthService, UserService, ProductService and PurchaseService"
git checkout develop && git merge --no-ff feature/backend-services
```

### 5. Backend: controladores y rutas

```
git checkout -b feature/backend-api develop
git commit -m "feat(backend): add REST controllers, FormRequest validation and route files"
git checkout develop && git merge --no-ff feature/backend-api
```

### 6. Backend: seguridad y middleware

```
git checkout -b feature/backend-security develop
git commit -m "feat(backend): add CheckRole middleware, CORS config and session-based auth"
git checkout develop && git merge --no-ff feature/backend-security
```

### 7. Frontend: configuracion base Angular 18

```
git checkout -b feature/frontend-setup develop
git commit -m "feat(frontend): Angular 18 standalone setup with TailwindCSS and lazy loading routes"
git checkout develop && git merge --no-ff feature/frontend-setup
```

### 8. Frontend: capa core (servicios, guards, interceptor)

```
git checkout -b feature/frontend-core develop
git commit -m "feat(frontend): add AuthService/CartService with Signals, guards and auth interceptor"
git checkout develop && git merge --no-ff feature/frontend-core
```

### 9. Frontend: modulo de autenticacion

```
git checkout -b feature/frontend-auth develop
git commit -m "feat(frontend): Login and Register with reactive forms and password strength validator"
git checkout develop && git merge --no-ff feature/frontend-auth
```

### 10. Frontend: modulo admin

```
git checkout -b feature/frontend-admin develop
git commit -m "feat(frontend): Admin module - Dashboard, UserList and ProductList with OnPush"
git checkout develop && git merge --no-ff feature/frontend-admin
```

### 11. Frontend: modulo usuario + carrito

```
git checkout -b feature/frontend-user develop
git commit -m "feat(frontend): User module - product catalog and shopping cart with real-time Signals"
git checkout develop && git merge --no-ff feature/frontend-user
```

### Release y merge a main

```
git checkout -b release/1.0.0 develop
git commit -m "chore(release): bump version to 1.0.0 and update CHANGELOG"
git checkout main && git merge --no-ff release/1.0.0
git tag -a v1.0.0 -m "Release v1.0.0 - User Product Manager"
git checkout develop && git merge --no-ff release/1.0.0
```

## Convencion de mensajes de commit (Conventional Commits)

Formato:
```
<tipo>(<ambito>): <descripcion corta>

[cuerpo opcional]

[pie opcional]
```

Tipos disponibles:
- `feat`     Nueva funcionalidad
- `fix`      Correccion de bug
- `chore`    Tareas de mantenimiento (dependencias, config)
- `docs`     Documentacion
- `refactor` Refactorizacion sin cambio de comportamiento
- `test`     Adicion o correccion de tests
- `style`    Cambios de formato (no logica)
- `perf`     Mejoras de rendimiento
