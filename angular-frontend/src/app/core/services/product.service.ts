import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  ApiResponse,
  PaginatedResponse,
  Product,
  PurchaseResult,
} from '@shared/interfaces/models.interface';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * Servicio de gestión de productos.
 *
 * Proporciona métodos para el catálogo de productos y el proceso de compra.
 */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http   = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/products`;

  /**
   * Obtiene el catálogo de productos paginado.
   *
   * @param page    Número de página.
   * @param perPage Elementos por página.
   * @returns Observable con la respuesta paginada.
   */
  getAll(
    page: number = 1,
    perPage: number = 15,
  ): Observable<ApiResponse<PaginatedResponse<Product>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    return this.http.get<ApiResponse<PaginatedResponse<Product>>>(
      this.apiUrl,
      { params },
    );
  }

  /**
   * Obtiene el detalle de un producto por su ID.
   *
   * @param id Identificador del producto.
   * @returns Observable con el producto.
   */
  getById(id: number): Observable<ApiResponse<Product>> {
    return this.http.get<ApiResponse<Product>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Crea un nuevo producto en el catálogo.
   *
   * @param data Datos del producto a crear.
   * @returns Observable con el producto creado.
   */
  create(
    data: Omit<Product, 'id' | 'created_at' | 'updated_at'>,
  ): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(this.apiUrl, data);
  }

  /**
   * Actualiza un producto existente.
   *
   * @param id   Identificador del producto.
   * @param data Datos parciales a actualizar.
   * @returns Observable con el producto actualizado.
   */
  update(
    id: number,
    data: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>,
  ): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Elimina un producto del catálogo.
   *
   * @param id Identificador del producto.
   * @returns Observable de la operación.
   */
  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Procesa la compra de un producto.
   *
   * @param productId Identificador del producto.
   * @param quantity  Cantidad a comprar.
   * @returns Observable con el resultado de la compra.
   */
  purchase(
    productId: number,
    quantity: number,
  ): Observable<ApiResponse<PurchaseResult>> {
    return this.http.post<ApiResponse<PurchaseResult>>(
      `${this.apiUrl}/${productId}/purchase`,
      { quantity },
    );
  }
}
