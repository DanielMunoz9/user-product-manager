import { Routes } from '@angular/router';

/**
 * Rutas del módulo de autenticación.
 *
 * Estas rutas son públicas: no requieren autenticación ni rol.
 * Se cargan con Lazy Loading desde app.routes.ts.
 */
export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
    title: 'Iniciar sesión',
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.component').then(
        (m) => m.RegisterComponent,
      ),
    title: 'Crear cuenta',
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];
