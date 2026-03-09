import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  Notification,
  NotificationService,
} from '@core/services/notification.service';

/**
 * Componente de notificaciones toast globales.
 *
 * Se renderiza en el componente raíz (AppComponent) y muestra
 * las notificaciones gestionadas por NotificationService.
 *
 * Usa OnPush y lectura de Signals para máxima eficiencia.
 * El listado se actualiza automáticamente al agregar/quitar notificaciones.
 */
@Component({
  selector: 'app-toast',
  standalone: true,
  templateUrl: './toast.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent {
  readonly notificationService = inject(NotificationService);

  /**
   * Cierra manualmente una notificación.
   *
   * @param notification Notificación a cerrar.
   */
  dismiss(notification: Notification): void {
    this.notificationService.dismiss(notification.id);
  }

  /**
   * Devuelve las clases Tailwind según el tipo de notificación.
   *
   * @param type Tipo de notificación.
   * @returns Cadena de clases CSS.
   */
  getClasses(type: Notification['type']): string {
    const base = 'flex items-start gap-3 p-4 rounded-lg shadow-lg border text-sm font-medium';
    const map: Record<Notification['type'], string> = {
      success: `${base} bg-green-50 border-green-300 text-green-800`,
      error:   `${base} bg-red-50   border-red-300   text-red-800`,
      warning: `${base} bg-yellow-50 border-yellow-300 text-yellow-800`,
      info:    `${base} bg-blue-50  border-blue-300  text-blue-800`,
    };
    return map[type];
  }
}
