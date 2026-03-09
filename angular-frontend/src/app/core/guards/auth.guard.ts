import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

/**
 * Guard de autenticación.
 *
 * Protege rutas que requieren que el usuario esté autenticado.
 * Si no hay sesión activa, redirige al formulario de login.
 *
 * Se implementa como función (functional guard) compatible con Angular 18.
 *
 * Uso en rutas:
 *   canActivate: [authGuard]
 */
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router      = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Redirigir al login y bloquear el acceso
  return router.createUrlTree(['/auth/login']);
};
