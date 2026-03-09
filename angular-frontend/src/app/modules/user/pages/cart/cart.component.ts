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
import { forkJoin } from 'rxjs';

/**
 * Componente del carrito de compras.
 *
 * Procesa la compra de TODOS los ítems del carrito en paralelo con forkJoin.
 * Valida que la cantidad no supere el stock disponible.
 */
@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './cart.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartComponent {
  readonly cartService            = inject(CartService);
  private readonly productService = inject(ProductService);

  readonly isPurchasing = signal(false);
  readonly purchaseMsg  = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  /**
   * Actualiza la cantidad de un ítem respetando el stock disponible.
   */
  updateQuantity(item: CartItem, quantity: number): void {
    const max = item.product.stock;
    const clamped = Math.min(Math.max(quantity, 0), max);
    this.cartService.updateQuantity(item.product.id, clamped);
  }

  removeItem(item: CartItem): void {
    this.cartService.removeItem(item.product.id);
  }

  /**
   * Procesa la compra de TODOS los ítems del carrito en paralelo usando forkJoin.
   *
   * Si alguno falla (p.ej. sin stock), se muestra el error pero los demás
   * han sido procesados correctamente.
   */
  checkout(): void {
    const items = this.cartService.items();
    if (items.length === 0 || this.isPurchasing()) return;

    this.isPurchasing.set(true);
    this.purchaseMsg.set(null);

    const requests = items.map((item) =>
      this.productService.purchase(item.product.id, item.quantity),
    );

    forkJoin(requests).subscribe({
      next: (results) => {
        const total = results.reduce((sum, r) => sum + r.data.total_price, 0);
        this.cartService.clear();
        this.isPurchasing.set(false);
        this.purchaseMsg.set({
          type: 'success',
          text: `¡Compra realizada con éxito! Total pagado: $${total.toFixed(2)}`,
        });
      },
      error: (err) => {
        this.isPurchasing.set(false);
        this.purchaseMsg.set({
          type: 'error',
          text: err?.error?.message ?? 'Error al procesar la compra. Verifica el stock disponible.',
        });
      },
    });
  }
}
