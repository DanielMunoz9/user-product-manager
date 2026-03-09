import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { catchError, throwError } from 'rxjs';

/**
 * Interceptor centralizado de manejo de errores HTTP.
 *
 * Captura todos los errores HAP de la aplicación y:
 * - Muestra una notificación toast con el mensaje de error.
 * - Redirige al login en caso de 401 (sesión expirada).
 * - Informa al usuario de errores de permisos (403).
 * - Maneja errores de servidor (5xx) con un mensaje genérico.
 *
 * @param req  La petición HTTP saliente.
 * @param next El siguiente handler en la cadena.
 * @returns Observable que propaga el error luego de procesarlo.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);
  const router              = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Ocurrió un error inesperado. Intente nuevamente.';

      if (error.status === 0) {
        // Error de red / sin conexión
        message = 'No se pudo conectar con el servidor. Verifica tu conexión.';
      } else if (error.status === 401) {
        // Sesión expirada o no autenticado
        message = 'Tu sesión ha expirado. Por favor inicia sesión nuevamente.';
        router.navigate(['/auth/login']);
      } else if (error.status === 403) {
        message = 'No tienes permisos para realizar esta acción.';
      } else if (error.status === 404) {
        message = error.error?.message ?? 'El recurso solicitado no fue encontrado.';
      } else if (error.status === 422) {
        // Errores de validación del servidor – el componente puede manejarlos también
        const validationErrors = error.error?.errors;
        if (validationErrors) {
          const firstError = Object.values(validationErrors as Record<string, string[]>)[0];
          message = Array.isArray(firstError) ? firstError[0] : String(firstError);
        } else {
          message = error.error?.message ?? 'Los datos enviados no son válidos.';
        }
      } else if (error.status >= 500) {
        message = 'Error interno del servidor. Intente más tarde.';
      } else if (error.error?.message) {
        message = error.error.message;
      }

      // Mostrar notificación global solo si no es una sesión expirada
      // (el redireccionamiento al login ya comunica el evento al usuario)
      if (error.status !== 401) {
        notificationService.error(message);
      }

      // Registrar en consola solo en desarrollo
      if (!isProduction()) {
        console.error('[HTTP Error]', error.status, error.url, error);
      }

      return throwError(() => error);
    }),
  );
};

/** Detecta si la app está en modo producción */
function isProduction(): boolean {
  return typeof window !== 'undefined' &&
    !window.location.hostname.includes('localhost');
}
