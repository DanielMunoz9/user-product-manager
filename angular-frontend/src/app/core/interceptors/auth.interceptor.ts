import { HttpInterceptorFn } from '@angular/common/http';

/**
 * Lee el valor de una cookie por nombre desde document.cookie.
 *
 * @param name Nombre de la cookie.
 * @returns Valor decodificado o null si no existe.
 */
function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Interceptor de autenticación (functional interceptor - Angular 18).
 *
 * Realiza dos tareas en cada petición:
 * 1. Adjunta { withCredentials: true } para enviar cookies HTTPOnly de Sanctum.
 * 2. Lee el cookie XSRF-TOKEN (escrito por Sanctum en GET /sanctum/csrf-cookie)
 *    y lo inyecta como header X-XSRF-TOKEN en peticiones mutantes (POST/PUT/PATCH/DELETE).
 *
 * Esto es necesario porque withFetch() está desactivado para garantizar
 * la lectura correcta de cookies en XMLHttpRequest.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];

  let modifiedReq = req.clone({ withCredentials: true });

  if (mutatingMethods.includes(req.method)) {
    const xsrfToken = getCookie('XSRF-TOKEN');
    if (xsrfToken) {
      modifiedReq = modifiedReq.clone({
        headers: modifiedReq.headers.set('X-XSRF-TOKEN', xsrfToken),
      });
    }
  }

  return next(modifiedReq);
};
