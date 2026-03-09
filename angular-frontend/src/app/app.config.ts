import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { authInterceptor } from '@core/interceptors/auth.interceptor';
import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { APP_ROUTES } from './app.routes';

/**
 * Configuración principal de la aplicación Angular 18 (standalone).
 *
 * Se utiliza el nuevo sistema de configuración funcional que reemplaza
 * a NgModules en aplicaciones modernas de Angular 18.
 *
 * Nota: Se omite withFetch() deliberadamente para que Angular use
 * XMLHttpRequest, que lee correctamente el cookie XSRF-TOKEN de Sanctum.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    // Optimización de la detección de cambios con coalescing
    provideZoneChangeDetection({ eventCoalescing: true }),

    // Router con input binding y transiciones de vista
    provideRouter(
      APP_ROUTES,
      withComponentInputBinding(),
      withViewTransitions(),
    ),

    // HttpClient con interceptor de auth y manejo centralizado de errores
    provideHttpClient(
      withInterceptors([authInterceptor, errorInterceptor]),
    ),
  ],
};
