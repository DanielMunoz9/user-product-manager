import { Injectable, computed, signal } from '@angular/core';

/** Tipos de notificación disponibles */
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

/** Estructura de una notificación toast */
export interface Notification {
  id: number;
  type: NotificationType;
  message: string;
}

/**
 * Servicio centralizado de notificaciones toast.
 *
 * Expone métodos de conveniencia (success, error, warning, info) y
 * gestiona la lista de notificaciones activas mediante Angular Signals.
 *
 * Las notificaciones se auto-eliminan tras {@link TOAST_DURATION_MS} ms.
 *
 * @example
 * ```ts
 * notificationService.success('Producto guardado correctamente.');
 * notificationService.error('No tienes permisos para esta acción.');
 * ```
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  /** Duración en ms antes de auto-cerrar un toast */
  private readonly TOAST_DURATION_MS = 4000;

  /** Contador para IDs únicos */
  private nextId = 0;

  /** Estado interno de notificaciones activas */
  private readonly _notifications = signal<Notification[]>([]);

  /** Lista de notificaciones activas (solo lectura) */
  readonly notifications = this._notifications.asReadonly();

  /** Indica si hay notificaciones activas */
  readonly hasNotifications = computed(() => this._notifications().length > 0);

  /**
   * Muestra una notificación de éxito.
   *
   * @param message Texto descriptivo del éxito.
   */
  success(message: string): void {
    this.add('success', message);
  }

  /**
   * Muestra una notificación de error.
   *
   * @param message Texto descriptivo del error.
   */
  error(message: string): void {
    this.add('error', message);
  }

  /**
   * Muestra una notificación de advertencia.
   *
   * @param message Texto de la advertencia.
   */
  warning(message: string): void {
    this.add('warning', message);
  }

  /**
   * Muestra una notificación informativa.
   *
   * @param message Texto informativo.
   */
  info(message: string): void {
    this.add('info', message);
  }

  /**
   * Elimina una notificación por su ID.
   *
   * @param id ID de la notificación a eliminar.
   */
  dismiss(id: number): void {
    this._notifications.update((list) => list.filter((n) => n.id !== id));
  }

  /**
   * Agrega una notificación a la lista y programa su auto-cierre.
   *
   * @param type    Tipo de notificación.
   * @param message Texto del mensaje.
   */
  private add(type: NotificationType, message: string): void {
    const id = ++this.nextId;
    this._notifications.update((list) => [...list, { id, type, message }]);

    // Auto-cerrar tras la duración configurada
    setTimeout(() => this.dismiss(id), this.TOAST_DURATION_MS);
  }
}
