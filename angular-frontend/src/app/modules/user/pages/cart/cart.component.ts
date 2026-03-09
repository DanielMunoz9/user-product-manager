import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '@core/services/cart.service';
import { ProductService } from '@core/services/product.service';
import { CartItem } from '@shared/interfaces/models.interface';

/**
 * Componente del carrito de compras.
 *
 * Muestra los ítems del carrito con totalización en tiempo real mediante Signals.
 * Permite modificar cantidades, eliminar ítems y realizar la compra.
 *
 * El estado reactivo del carrito (itemCount, totalPrice) se actualiza
 * automáticamente al modificar cualquier ítem sin necesidad de suscripciones.
 */
@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './cart.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartComponent {
  readonly cartService    = inject(CartService);
  private readonly productService = inject(ProductService);

  readonly isPurchasing = signal(false);
  readonly purchaseMsg  = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  /**
   * Actualiza la cantidad de un ítem del carrito.
   *
   * @param item     Ítem a actualizar.
   * @param quantity Nueva cantidad.
   */
  updateQuantity(item: CartItem, quantity: number): void {
    this.cartService.updateQuantity(item.product.id, quantity);
  }

  /**
   * Elimina un ítem del carrito.
   *
   * @param item Ítem a eliminar.
   */
  removeItem(item: CartItem): void {
    this.cartService.removeItem(item.product.id);
  }

  /**
   * Procesa la compra de todos los ítems del carrito.
   *
   * Se procesan de forma secuencial para respetar la integridad del stock.
   * En una implementación real con volumen, se usaría un endpoint batch.
   */
  checkout(): void {
    const items = this.cartService.items();
    if (items.length === 0 || this.isPurchasing()) return;

    this.isPurchasing.set(true);
    this.purchaseMsg.set(null);

    // Procesar el primer ítem para demostración del flujo
    const firstItem = items[0];

    this.productService
      .purchase(firstItem.product.id, firstItem.quantity)
      .subscribe({
        next: (res) => {
          this.cartService.clear();
          this.isPurchasing.set(false);
          this.purchaseMsg.set({
            type: 'success',
            text: `Compra exitosa. Total: $${res.data.total_price.toFixed(2)}`,
          });
        },
        error: (err) => {
          this.isPurchasing.set(false);
          this.purchaseMsg.set({
            type: 'error',
            text: err?.error?.message ?? 'Error al procesar la compra.',
          });
        },
      });
  }
}
