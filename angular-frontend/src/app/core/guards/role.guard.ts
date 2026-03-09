import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { UserRole } from '@shared/interfaces/models.interface';

/**
 * Guard de roles.
 *
 * Fábrica que genera un guard para verificar que el usuario
 * autenticado posea el rol requerido.
 *
 * Si el usuario no tiene el rol adecuado:
 *   - Admin -> redirige al catálogo de usuario.
 *   - Sin sesión -> redirige al login.
 *
 * Uso en rutas:
 *   canActivate: [authGuard, roleGuard('admin')]
 *
 * @param requiredRole Rol que debe poseer el usuario.
 * @returns CanActivateFn para usar en la definición de rutas.
 */
export const roleGuard = (requiredRole: UserRole): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router      = inject(Router);

    const user = authService.currentUser();

    if (!user) {
      return router.createUrlTree(['/auth/login']);
    }

    if (user.role !== requiredRole) {
      // El usuario está autenticado pero no tiene el rol necesario
      const fallback = user.role === 'user' ? '/catalog' : '/auth/login';
      return router.createUrlTree([fallback]);
    }

    return true;
  };
};
