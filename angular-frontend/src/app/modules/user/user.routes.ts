import { Routes } from '@angular/router';

/**
 * Rutas del módulo de usuario.
 *
 * Protegidas por authGuard en app.routes.ts.
 * Accesibles para cualquier usuario autenticado.
 */
export const USER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/catalog/catalog.component').then(
        (m) => m.CatalogComponent,
      ),
    title: 'Catálogo de productos',
  },
  {
    path: 'cart',
    loadComponent: () =>
      import('./pages/cart/cart.component').then((m) => m.CartComponent),
    title: 'Carrito de compras',
  },
];
