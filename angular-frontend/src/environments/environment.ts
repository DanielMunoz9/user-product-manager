/**
 * Configuración del entorno de desarrollo.
 *
 * En producción, este archivo es reemplazado por environment.production.ts
 * mediante file replacements en angular.json.
 */
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api',
} as const;
