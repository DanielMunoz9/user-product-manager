import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  ApiResponse,
  LoginCredentials,
  RegisterData,
  User,
} from '@shared/interfaces/models.interface';
import { Observable, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * Servicio de autenticación.
 *
 * Gestiona el estado de la sesión del usuario utilizando Angular Signals.
 * Se comunica con la API de Laravel mediante cookies HTTPOnly (Sanctum stateful).
 *
 * El estado del usuario se persiste en un Signal privado y se expone
 * mediante computed signals de solo lectura.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http   = inject(HttpClient);
  private readonly router = inject(Router);

  /** URL base de la API */
  private readonly apiUrl   = `${environment.apiUrl}/auth`;

  /** URL raíz del backend (sin /api) para el CSRF cookie de Sanctum */
  private readonly baseUrl  = environment.apiUrl.replace('/api', '');

  /**
   * Estado interno del usuario autenticado.
   * null indica que no hay sesión activa.
   */
  private readonly _currentUser = signal<User | null>(null);

  /** Usuario actual (solo lectura) */
  readonly currentUser = this._currentUser.asReadonly();

  /** Indica si hay un usuario autenticado */
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  /** Rol del usuario actual */
  readonly userRole = computed(() => this._currentUser()?.role ?? null);

  /** Indica si el usuario tiene rol de administrador */
  readonly isAdmin = computed(() => this._currentUser()?.role === 'admin');

  /**
   * Solicita el CSRF cookie de Sanctum.
   *
   * Debe llamarse antes de cualquier POST/PUT/DELETE para que
   * el navegador reciba el XSRF-TOKEN y lo incluya automáticamente.
   *
   * @returns Observable vacío (204 No Content).
   */
  private getCsrfCookie(): Observable<void> {
    return this.http.get<void>(`${this.baseUrl}/sanctum/csrf-cookie`);
  }

  /**
   * Registra un nuevo usuario en el sistema.
   *
   * @param data Datos del formulario de registro.
   * @returns Observable con el usuario creado.
   */
  register(data: RegisterData): Observable<ApiResponse<User>> {
    return this.getCsrfCookie().pipe(
      switchMap(() =>
        this.http
          .post<ApiResponse<User>>(`${this.apiUrl}/register`, data)
          .pipe(tap((res) => this._currentUser.set(res.data))),
      ),
    );
  }

  /**
   * Autentica al usuario con sus credenciales.
   *
   * Primero obtiene el CSRF cookie de Sanctum y luego envía las credenciales.
   *
   * @param credentials Email y contraseña del usuario.
   * @returns Observable con el usuario autenticado.
   */
  login(credentials: LoginCredentials): Observable<ApiResponse<User>> {
    return this.getCsrfCookie().pipe(
      switchMap(() =>
        this.http
          .post<ApiResponse<User>>(`${this.apiUrl}/login`, credentials)
          .pipe(tap((res) => this._currentUser.set(res.data))),
      ),
    );
  }

  /**
   * Cierra la sesión del usuario autenticado.
   *
   * Limpia el estado local y redirige al login.
   *
   * @returns Observable de la petición.
   */
  logout(): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/logout`, {}).pipe(
      tap(() => {
        this._currentUser.set(null);
        this.router.navigate(['/auth/login']);
      }),
    );
  }

  /**
   * Obtiene el perfil del usuario autenticado desde la API.
   *
   * Útil para rehidratar el estado al recargar la página.
   *
   * @returns Observable con el perfil del usuario.
   */
  fetchCurrentUser(): Observable<ApiResponse<User>> {
    return this.http
      .get<ApiResponse<User>>(`${this.apiUrl}/me`)
      .pipe(tap((res) => this._currentUser.set(res.data)));
  }

  /**
   * Establece el usuario actual manualmente (uso interno).
   *
   * @param user Usuario a establecer o null para limpiar sesión.
   */
  setCurrentUser(user: User | null): void {
    this._currentUser.set(user);
  }
}
