import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from '@shared/components/toast/toast.component';

/**
 * Componente raíz de la aplicación.
 *
 * Actúa como shell principal que contiene el router outlet.
 * Utiliza ChangeDetectionStrategy.OnPush para optimizar el rendimiento.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent],
  template: `
    <router-outlet />
    <app-toast />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
