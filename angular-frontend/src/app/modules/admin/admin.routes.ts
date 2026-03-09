import { Routes } from '@angular/router';

/**
 * Rutas del módulo de administración.
 *
 * Todas las rutas están protegidas por authGuard + roleGuard('admin'),
 * aplicados en el nivel padre en app.routes.ts.
 */
export const ADMIN_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent,
      ),
    title: 'Panel de administración',
  },
  {
    path: 'users',
    loadComponent: () =>
      import('./pages/users/user-list.component').then(
        (m) => m.UserListComponent,
      ),
    title: 'Gestión de usuarios',
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./pages/products/product-list.component').then(
        (m) => m.ProductListComponent,
      ),
    title: 'Gestión de productos',
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./pages/profile/profile.component').then(
        (m) => m.ProfileComponent,
      ),
    title: 'Mi perfil',
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
];
