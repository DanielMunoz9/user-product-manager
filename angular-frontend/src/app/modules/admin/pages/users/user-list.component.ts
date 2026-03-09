import {
  ChangeDetectionStrategy,
  Component,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  inject,
  input,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '@core/services/user.service';
import { PaginatedResponse, User } from '@shared/interfaces/models.interface';
import { Subject, takeUntil } from 'rxjs';

/**
 * Componente de listado y gestión de usuarios (CRUD).
 *
 * Demuestra el uso de:
 * - ngOnInit, ngOnChanges, ngOnDestroy (todos los lifecycle hooks)
 * - ChangeDetectionStrategy.OnPush
 * - Angular Signals para estado reactivo
 * - @for y @if de la nueva sintaxis de control de flujo (Angular 18)
 * - Paginación del lado del servidor
 */
@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './user-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserListComponent implements OnInit, OnChanges, OnDestroy {
  private readonly userService = inject(UserService);
  private readonly destroy$    = new Subject<void>();

  /** Input para filtrado externo (demuestra ngOnChanges) */
  readonly filterRole = input<string>('');

  readonly users      = signal<User[]>([]);
  readonly pagination = signal<Omit<PaginatedResponse<User>, 'data'> | null>(null);
  readonly isLoading  = signal(false);
  readonly errorMsg   = signal<string | null>(null);
  readonly currentPage = signal(1);

  ngOnInit(): void {
    this.loadUsers(1);
  }

  /**
   * Responde a cambios en el input filterRole para recargar datos.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['filterRole'] && !changes['filterRole'].isFirstChange()) {
      this.loadUsers(1);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Carga la página de usuarios indicada.
   *
   * @param page Número de página a cargar.
   */
  loadUsers(page: number): void {
    this.isLoading.set(true);
    this.errorMsg.set(null);

    this.userService
      .getAll(page)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          const { data: users, ...meta } = res.data;
          this.users.set(users);
          this.pagination.set(meta);
          this.currentPage.set(page);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.errorMsg.set(err?.error?.message ?? 'Error al cargar usuarios.');
          this.isLoading.set(false);
        },
      });
  }

  /**
   * Navega a la página anterior.
   */
  prevPage(): void {
    const page = this.currentPage();
    if (page > 1) {
      this.loadUsers(page - 1);
    }
  }

  /**
   * Navega a la página siguiente.
   */
  nextPage(): void {
    const meta = this.pagination();
    if (meta && this.currentPage() < meta.last_page) {
      this.loadUsers(this.currentPage() + 1);
    }
  }

  /**
   * Elimina un usuario tras confirmación del administrador.
   *
   * @param user Usuario a eliminar.
   */
  deleteUser(user: User): void {
    if (!confirm(`¿Eliminar al usuario "${user.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    this.userService
      .delete(user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => this.loadUsers(this.currentPage()),
        error: (err) => this.errorMsg.set(err?.error?.message ?? 'Error al eliminar usuario.'),
      });
  }
}
