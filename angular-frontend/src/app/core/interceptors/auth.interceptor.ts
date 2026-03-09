import { HttpInterceptorFn } from '@angular/common/http';

/**
 * Interceptor de autenticación (functional interceptor - Angular 18).
 *
 * Adjunta las credenciales de sesión a todas las peticiones HTTP
 * mediante la configuración { withCredentials: true }.
 *
 * Esto es necesario para que el navegador incluya las cookies HTTPOnly
 * de Sanctum en las peticiones cross-origin al backend Laravel.
 *
 * Configuración requerida en el backend:
 *   - config/cors.php: 'supports_credentials' => true
 *   - .env: SANCTUM_STATEFUL_DOMAINS=localhost:4200
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  /*
   * Clonar la request para agregar withCredentials.
   * Las requests HTTP son inmutables, por lo que se debe clonar
   * antes de modificarlas.
   */
  const authenticatedReq = req.clone({
    withCredentials: true,
  });

  return next(authenticatedReq);
};
