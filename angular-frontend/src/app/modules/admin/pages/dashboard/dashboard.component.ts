import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { ProductService } from '@core/services/product.service';
import { UserService } from '@core/services/user.service';
import { Subject, forkJoin, takeUntil } from 'rxjs';

/**
 * Componente de panel de control (dashboard) para administradores.
 *
 * Demuestra el uso de:
 * - ngOnInit para iniciar la carga de datos
 * - ngOnDestroy con Subject para cancelar suscripciones (evitar memory leaks)
 * - forkJoin para peticiones paralelas
 * - Angular Signals para estado reactivo
 * - ChangeDetectionStrategy.OnPush
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly userService    = inject(UserService);
  private readonly productService = inject(ProductService);
  readonly authService            = inject(AuthService);

  /** Subject para cancelar suscripciones al destruir el componente */
  private readonly destroy$ = new Subject<void>();

  readonly totalUsers    = signal<number>(0);
  readonly totalProducts = signal<number>(0);
  readonly isLoading     = signal(true);

  ngOnInit(): void {
    this.loadStats();
  }

  ngOnDestroy(): void {
    // Completar el subject cancela todas las suscripciones pendientes
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Carga las estadísticas del dashboard en paralelo.
   */
  private loadStats(): void {
    forkJoin({
      users:    this.userService.getAll(1, 1),
      products: this.productService.getAll(1, 1),
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ users, products }) => {
          this.totalUsers.set(users.data.total);
          this.totalProducts.set(products.data.total);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      });
  }

  /**
   * Cierra la sesión del administrador.
   */
  logout(): void {
    this.authService.logout().subscribe();
  }
}
