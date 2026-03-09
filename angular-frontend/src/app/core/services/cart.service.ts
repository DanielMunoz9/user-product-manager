import { Injectable, computed, signal } from '@angular/core';
import { CartItem, Product } from '@shared/interfaces/models.interface';

/**
 * Servicio del carrito de compras.
 *
 * Gestiona el estado del carrito utilizando Angular Signals.
 * El carrito actualiza en tiempo real el contador de productos
 * y el precio total mediante computed signals.
 *
 * Este servicio es providedIn: 'root' por lo que el estado
 * persiste durante toda la sesión del navegador.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  /**
   * Estado interno del carrito.
   * Se utiliza un Signal para reactividad sin RxJS.
   */
  private readonly _items = signal<CartItem[]>([]);

  /** Lista de ítems del carrito (solo lectura) */
  readonly items = this._items.asReadonly();

  /** Número total de productos en el carrito */
  readonly itemCount = computed(() =>
    this._items().reduce((acc, item) => acc + item.quantity, 0),
  );

  /** Precio total del carrito */
  readonly totalPrice = computed(() =>
    this._items().reduce((acc, item) => acc + item.subtotal, 0),
  );

  /** Indica si el carrito está vacío */
  readonly isEmpty = computed(() => this._items().length === 0);

  /**
   * Agrega un producto al carrito.
   *
   * Si el producto ya existe, incrementa la cantidad.
   * Calcula automáticamente el subtotal.
   *
   * @param product  Producto a agregar.
   * @param quantity Cantidad a añadir (por defecto 1).
   */
  addItem(product: Product, quantity: number = 1): void {
    this._items.update((items) => {
      const existingIndex = items.findIndex(
        (item) => item.product.id === product.id,
      );

      if (existingIndex >= 0) {
        // Actualizar cantidad del ítem existente
        return items.map((item, index) =>
          index === existingIndex
            ? {
                ...item,
                quantity: item.quantity + quantity,
                subtotal: (item.quantity + quantity) * product.price,
              }
            : item,
        );
      }

      // Agregar nuevo ítem al carrito
      return [
        ...items,
        {
          product,
          quantity,
          subtotal: product.price * quantity,
        },
      ];
    });
  }

  /**
   * Elimina un producto del carrito por su ID.
   *
   * @param productId Identificador del producto a eliminar.
   */
  removeItem(productId: number): void {
    this._items.update((items) =>
      items.filter((item) => item.product.id !== productId),
    );
  }

  /**
   * Actualiza la cantidad de un ítem del carrito.
   *
   * Si la cantidad es 0 o menor, elimina el ítem.
   *
   * @param productId Identificador del producto.
   * @param quantity  Nueva cantidad.
   */
  updateQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }

    this._items.update((items) =>
      items.map((item) =>
        item.product.id === productId
          ? { ...item, quantity, subtotal: item.product.price * quantity }
          : item,
      ),
    );
  }

  /**
   * Vacía completamente el carrito de compras.
   */
  clear(): void {
    this._items.set([]);
  }
}
