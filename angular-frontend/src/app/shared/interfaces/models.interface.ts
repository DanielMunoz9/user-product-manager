/**
 * Interfaces de tipado para los modelos de la API.
 *
 * Estas interfaces reflejan la estructura de los objetos JSON
 * retornados por el backend Laravel.
 */

/** Roles disponibles en el sistema */
export type UserRole = 'admin' | 'user';

/** Representa un usuario del sistema */
export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

/** Representa un producto del catálogo */
export interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  created_at: string;
  updated_at: string;
}

/** Representa un ítem del carrito de compras */
export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

/** Estructura estándar de respuesta de la API */
export interface ApiResponse<T = unknown> {
  message: string;
  data: T;
}

/** Respuesta paginada de la API */
export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  per_page: number;
  to: number;
  total: number;
}

/** Credenciales de inicio de sesión */
export interface LoginCredentials {
  email: string;
  password: string;
  remember?: boolean;
}

/** Datos de registro de usuario */
export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

/** Resultado de una compra */
export interface PurchaseResult {
  product: Pick<Product, 'id' | 'name' | 'price'>;
  quantity: number;
  unit_price: number;
  total_price: number;
  remaining_stock: number;
}
