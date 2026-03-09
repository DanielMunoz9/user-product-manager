import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { roleGuard } from '@core/guards/role.guard';

/**
 * Definición del árbol de rutas de la aplicación.
 *
 * Se utiliza Lazy Loading en todos los módulos de funcionalidad
 * para reducir el bundle inicial y mejorar el tiempo de carga.
 *
 * Estructura de acceso:
 *  /auth/**          -> público
 *  /admin/**         -> requiere autenticación + rol admin
 *  /catalog/**       -> requiere autenticación (cualquier rol)
 */
export const APP_ROUTES: Routes = [
  {
    // Redirigir raíz al módulo de autenticación
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full',
  },
  {
    // Módulo de autenticación (público)
    path: 'auth',
    loadChildren: () =>
      import('@modules/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    // Módulo de administración (requiere auth + rol admin)
    path: 'admin',
    canActivate: [authGuard, roleGuard('admin')],
    loadChildren: () =>
      import('@modules/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    // Módulo de catálogo para usuarios autenticados
    path: 'catalog',
    canActivate: [authGuard],
    loadChildren: () =>
      import('@modules/user/user.routes').then((m) => m.USER_ROUTES),
  },
  {
    // Ruta comodín: redirigir al login en caso de URL inválida
    path: '**',
    redirectTo: 'auth/login',
  },
];
