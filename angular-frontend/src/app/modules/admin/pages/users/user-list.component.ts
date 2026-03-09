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
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserService } from '@core/services/user.service';
import { PaginatedResponse, User, UserRole } from '@shared/interfaces/models.interface';
import { Subject, takeUntil } from 'rxjs';

/**
 * Componente de listado y gestión de usuarios (CRUD completo).
 *
 * Demuestra el uso de:
 * - ngOnInit, ngOnChanges, ngOnDestroy (todos los lifecycle hooks)
 * - ChangeDetectionStrategy.OnPush
 * - Angular Signals para estado reactivo
 * - Formulario reactivo con precarga de datos (edición dinámica)
 * - @for y @if de la nueva sintaxis de control de flujo (Angular 18)
 * - Paginación del lado del servidor
 */
@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [RouterLink, DatePipe, ReactiveFormsModule],
  templateUrl: './user-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserListComponent implements OnInit, OnChanges, OnDestroy {
  private readonly userService = inject(UserService);
  private readonly fb          = inject(FormBuilder);
  private readonly destroy$    = new Subject<void>();

  /** Input para filtrado externo (demuestra ngOnChanges) */
  readonly filterRole = input<string>('');

  readonly users       = signal<User[]>([]);
  readonly pagination  = signal<Omit<PaginatedResponse<User>, 'data'> | null>(null);
  readonly isLoading   = signal(false);
  readonly isSaving    = signal(false);
  readonly errorMsg    = signal<string | null>(null);
  readonly currentPage = signal(1);

  /** null = cerrado, 'create' | 'edit' = abierto */
  readonly modalMode   = signal<'create' | 'edit' | null>(null);
  readonly editingUser = signal<User | null>(null);

  userForm = this.fb.group({
    name:     ['', [Validators.required, Validators.minLength(2)]],
    email:    ['', [Validators.required, Validators.email]],
    password: [''],
    role:     ['user' as UserRole, Validators.required],
  });

  ngOnInit(): void {
    this.loadUsers(1);
  }

  /**
   * Responde a cambios en el input filterRole para recargar datos.
   * Demuestra uso de ngOnChanges.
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

  /** Abre el modal en modo creación. */
  openCreate(): void {
    this.editingUser.set(null);
    this.userForm.reset({ role: 'user' });
    this.userForm.get('password')?.setValidators([
      Validators.required,
      Validators.minLength(8),
    ]);
    this.userForm.get('password')?.updateValueAndValidity();
    this.modalMode.set('create');
  }

  /**
   * Abre el modal en modo edición precargando los datos del usuario.
   *
   * @param user Usuario a editar.
   */
  openEdit(user: User): void {
    this.editingUser.set(user);
    this.userForm.patchValue({ name: user.name, email: user.email, role: user.role, password: '' });
    this.userForm.get('password')?.clearValidators();
    this.userForm.get('password')?.updateValueAndValidity();
    this.modalMode.set('edit');
  }

  /** Cierra el modal. */
  closeModal(): void {
    this.modalMode.set(null);
    this.errorMsg.set(null);
  }

  /**
   * Envía el formulario para crear o actualizar un usuario.
   */
  onSubmit(): void {
    if (this.userForm.invalid || this.isSaving()) return;

    const val = this.userForm.value;
    const mode = this.modalMode();
    this.isSaving.set(true);

    const request$ = mode === 'create'
      ? this.userService.create({
          name:     val.name!,
          email:    val.email!,
          role:     val.role! as UserRole,
          password: val.password!,
        })
      : this.userService.update(this.editingUser()!.id, {
          name:  val.name ?? undefined,
          email: val.email ?? undefined,
          role:  (val.role ?? undefined) as UserRole | undefined,
          ...(val.password ? { password: val.password } : {}),
        });

    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.closeModal();
        this.loadUsers(this.currentPage());
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message ?? 'Error al guardar.');
        this.isSaving.set(false);
      },
    });
  }

  /** Navega a la página anterior. */
  prevPage(): void {
    if (this.currentPage() > 1) this.loadUsers(this.currentPage() - 1);
  }

  /** Navega a la página siguiente. */
  nextPage(): void {
    const meta = this.pagination();
    if (meta && this.currentPage() < meta.last_page) this.loadUsers(this.currentPage() + 1);
  }

  /**
   * Elimina un usuario tras confirmación.
   *
   * @param user Usuario a eliminar.
   */
  deleteUser(user: User): void {
    if (!confirm(`¿Eliminar al usuario "${user.name}"? Esta acción no se puede deshacer.`)) return;

    this.userService
      .delete(user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => this.loadUsers(this.currentPage()),
        error: (err) => this.errorMsg.set(err?.error?.message ?? 'Error al eliminar usuario.'),
      });
  }
}

