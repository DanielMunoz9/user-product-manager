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
import { ProductService } from '@core/services/product.service';
import { PaginatedResponse, Product } from '@shared/interfaces/models.interface';
import { Subject, takeUntil } from 'rxjs';

/**
 * Componente de listado y gestión de productos (admin).
 *
 * Permite al administrador ver, crear, editar y eliminar productos.
 * Utiliza paginación del lado del servidor.
 */
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './product-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListComponent implements OnInit, OnDestroy {
  private readonly productService = inject(ProductService);
  private readonly destroy$       = new Subject<void>();

  readonly products    = signal<Product[]>([]);
  readonly pagination  = signal<Omit<PaginatedResponse<Product>, 'data'> | null>(null);
  readonly isLoading   = signal(false);
  readonly errorMsg    = signal<string | null>(null);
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
    this.errorMsg.set(null);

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
        error: (err) => {
          this.errorMsg.set(err?.error?.message ?? 'Error al cargar productos.');
          this.isLoading.set(false);
        },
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

  deleteProduct(product: Product): void {
    if (!confirm(`¿Eliminar el producto "${product.name}"?`)) return;

    this.productService
      .delete(product.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => this.loadProducts(this.currentPage()),
        error: (err) => this.errorMsg.set(err?.error?.message ?? 'Error al eliminar.'),
      });
  }
}
