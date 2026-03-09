import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

/**
 * Punto de entrada de la aplicación Angular 18.
 *
 * Se usa bootstrapApplication (standalone) en lugar de
 * platformBrowserDynamic().bootstrapModule() (eliminado con NgModules).
 */
bootstrapApplication(AppComponent, appConfig).catch((err) =>
  console.error('Error al inicializar la aplicación:', err),
);
