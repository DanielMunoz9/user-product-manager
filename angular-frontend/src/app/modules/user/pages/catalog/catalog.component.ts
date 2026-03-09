import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '@core/services/cart.service';
import { ProductService } from '@core/services/product.service';
import { PaginatedResponse, Product } from '@shared/interfaces/models.interface';
import { Subject, takeUntil } from 'rxjs';

/**
 * Componente del catálogo de productos para usuarios.
 *
 * Muestra los productos disponibles con opción de agregar al carrito.
 * El contador del carrito se actualiza en tiempo real mediante Signals.
 */
@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './catalog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogComponent implements OnInit, OnDestroy {
  private readonly productService = inject(ProductService);
  readonly cartService            = inject(CartService);
  private readonly destroy$       = new Subject<void>();

  readonly products    = signal<Product[]>([]);
  readonly pagination  = signal<Omit<PaginatedResponse<Product>, 'data'> | null>(null);
  readonly isLoading   = signal(false);
  readonly currentPage = signal(1);

  ngOnInit(): void {
    this.loadProducts(1);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProducts(page: number): void {
    this.isLoading.set(true);

    this.productService
      .getAll(page)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          const { data: products, ...meta } = res.data;
          this.products.set(products);
          this.pagination.set(meta);
          this.currentPage.set(page);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      });
  }

  prevPage(): void {
    if (this.currentPage() > 1) this.loadProducts(this.currentPage() - 1);
  }

  nextPage(): void {
    const meta = this.pagination();
    if (meta && this.currentPage() < meta.last_page) {
      this.loadProducts(this.currentPage() + 1);
    }
  }

  /**
   * Agrega un producto al carrito de compras.
   *
   * @param product Producto a agregar.
   */
  addToCart(product: Product): void {
    if (product.stock < 1) return;
    this.cartService.addItem(product, 1);
  }
}
