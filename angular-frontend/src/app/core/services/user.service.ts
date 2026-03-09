import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  ApiResponse,
  PaginatedResponse,
  User,
} from '@shared/interfaces/models.interface';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * Servicio de gestión de usuarios.
 *
 * Proporciona métodos para las operaciones CRUD de usuarios.
 * Solo accesible por administradores (controlado por RoleGuard en el router).
 */
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http   = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/users`;

  /**
   * Obtiene la lista paginada de usuarios.
   *
   * @param page    Número de página.
   * @param perPage Elementos por página.
   * @returns Observable con la respuesta paginada.
   */
  getAll(
    page: number = 1,
    perPage: number = 15,
  ): Observable<ApiResponse<PaginatedResponse<User>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    return this.http.get<ApiResponse<PaginatedResponse<User>>>(this.apiUrl, {
      params,
    });
  }

  /**
   * Obtiene el detalle de un usuario por su ID.
   *
   * @param id Identificador del usuario.
   * @returns Observable con el usuario.
   */
  getById(id: number): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Crea un nuevo usuario.
   *
   * @param data Datos del usuario a crear.
   * @returns Observable con el usuario creado.
   */
  create(
    data: Omit<User, 'id' | 'created_at' | 'updated_at'> & { password: string },
  ): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(this.apiUrl, data);
  }

  /**
   * Actualiza los datos de un usuario existente.
   *
   * @param id   Identificador del usuario.
   * @param data Datos parciales a actualizar.
   * @returns Observable con el usuario actualizado.
   */
  update(
    id: number,
    data: Partial<User & { password: string }>,
  ): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Elimina un usuario del sistema.
   *
   * @param id Identificador del usuario.
   * @returns Observable de la operación.
   */
  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }
}
